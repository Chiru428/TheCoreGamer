/**
 * Tests for the lightweight endpoints used by the bookmark / "Add to list" buttons:
 *  - GET /api/user/lists/membership?articleId=…
 *  - GET /api/bookmarks?ids=1
 * They replace "download every list/bookmark with full articles just to test one id".
 */

// ── Prisma mock ──────────────────────────────────────────────────────────────
const mockListFindMany = jest.fn();
const mockBookmarkFindMany = jest.fn();
jest.mock("@/lib/prisma", () => ({
  prisma: {
    readingList: { findMany: (...args: unknown[]) => mockListFindMany(...args) },
    bookmark: { findMany: (...args: unknown[]) => mockBookmarkFindMany(...args) },
  },
}));

const mockEnsureSystemLists = jest.fn();
jest.mock("@/lib/systemLists", () => ({
  ensureSystemLists: (...args: unknown[]) => mockEnsureSystemLists(...args),
}));

// ── Auth / infra mocks ───────────────────────────────────────────────────────
const mockRequireAuth = jest.fn();
jest.mock("@/middleware/requireRole", () => ({
  requireAuth: () => mockRequireAuth(),
}));
jest.mock("@/middleware/rateLimit", () => ({
  rateLimit: jest.fn().mockResolvedValue(null),
}));
jest.mock("@/middleware/csrfProtection", () => ({
  csrfProtection: jest.fn().mockReturnValue(null),
}));
jest.mock("@/middleware/validateBody", () => ({
  validateBody: async (req: Request) => ({ data: await req.json(), error: null }),
}));
jest.mock("@/lib/sentry", () => ({ captureError: jest.fn() }));

import { GET as getMembership } from "@/app/api/user/lists/membership/route";
import { GET as getBookmarks } from "@/app/api/bookmarks/route";
import { NextResponse } from "next/server";

function get(url: string): Request {
  return new Request(url);
}

describe("GET /api/user/lists/membership", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ session: { user: { id: "user-1" } }, error: null });
  });

  it("returns every list with the id of the item that holds the article, or null", async () => {
    mockListFindMany.mockResolvedValue([
      { id: "list-b", name: "Favourites", Items: [{ id: "item-9" }] },
      { id: "list-a", name: "Read later", Items: [] },
    ]);
    const res = await getMembership(get("http://localhost/api/user/lists/membership?articleId=art-1"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toEqual([
      { id: "list-b", name: "Favourites", itemId: "item-9" },
      { id: "list-a", name: "Read later", itemId: null },
    ]);
  });

  it("is ONE query, scoped to the user, filtering items by the article (not loading full lists)", async () => {
    mockListFindMany.mockResolvedValue([]);
    await getMembership(get("http://localhost/api/user/lists/membership?articleId=art-1"));
    expect(mockListFindMany).toHaveBeenCalledTimes(1);
    const args = mockListFindMany.mock.calls[0][0];
    expect(args.where).toEqual({ userId: "user-1", systemType: null });
    expect(mockEnsureSystemLists).not.toHaveBeenCalled();
    expect(args.select.Items.where).toEqual({ OR: [{ articleId: "art-1" }] });
    expect(args.select.Items.take).toBe(1);
    expect(args.include).toBeUndefined();
  });

  it("supports games as well as articles", async () => {
    mockListFindMany.mockResolvedValue([]);
    await getMembership(get("http://localhost/api/user/lists/membership?gameId=game-1"));
    expect(mockEnsureSystemLists).toHaveBeenCalledWith("user-1");
    expect(mockListFindMany.mock.calls[0][0].where).toEqual({ userId: "user-1", systemType: { not: null } });
    expect(mockListFindMany.mock.calls[0][0].select.Items.where).toEqual({ OR: [{ gameId: "game-1" }] });
  });

  it("returns 400 when neither articleId nor gameId is given", async () => {
    const res = await getMembership(get("http://localhost/api/user/lists/membership"));
    expect(res.status).toBe(400);
    expect(mockListFindMany).not.toHaveBeenCalled();
  });

  it("returns the auth error when not signed in", async () => {
    mockRequireAuth.mockResolvedValue({
      session: null,
      error: NextResponse.json({ success: false }, { status: 401 }),
    });
    const res = await getMembership(get("http://localhost/api/user/lists/membership?articleId=art-1"));
    expect(res.status).toBe(401);
    expect(mockListFindMany).not.toHaveBeenCalled();
  });
});

describe("GET /api/bookmarks?ids=1", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ session: { user: { id: "user-1" } }, error: null });
  });

  it("returns only the bookmarked article ids, without loading full articles", async () => {
    mockBookmarkFindMany.mockResolvedValue([{ articleId: "a1" }, { articleId: "a2" }]);
    const res = await getBookmarks(get("http://localhost/api/bookmarks?ids=1"));
    expect(res.status).toBe(200);
    expect((await res.json()).data).toEqual([{ articleId: "a1" }, { articleId: "a2" }]);
    const args = mockBookmarkFindMany.mock.calls[0][0];
    expect(args.where).toEqual({ userId: "user-1" });
    expect(args.select).toEqual({ articleId: true });
    expect(args.include).toBeUndefined();
  });

  it("without ?ids=1 still returns the full bookmarks (Bookmarks settings page)", async () => {
    mockBookmarkFindMany.mockResolvedValue([]);
    await getBookmarks(get("http://localhost/api/bookmarks"));
    const args = mockBookmarkFindMany.mock.calls[0][0];
    expect(args.include).toBeDefined();
    expect(args.select).toBeUndefined();
  });
});
