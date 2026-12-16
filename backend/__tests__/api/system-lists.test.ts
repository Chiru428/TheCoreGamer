/**
 * Rules for the built-in game lists (Favorites, Played, Wishlist).
 */
const mockListFindUnique = jest.fn();
const mockListFindMany = jest.fn();
const mockListCreateMany = jest.fn();
const mockListDelete = jest.fn();
const mockListUpdate = jest.fn();
const mockItemDeleteMany = jest.fn();
const mockItemCreate = jest.fn();
const mockGameFindUnique = jest.fn();
jest.mock("@/lib/prisma", () => ({
  prisma: {
    readingList: {
      findUnique: (...a: unknown[]) => mockListFindUnique(...a),
      findMany: (...a: unknown[]) => mockListFindMany(...a),
      createMany: (...a: unknown[]) => mockListCreateMany(...a),
      delete: (...a: unknown[]) => mockListDelete(...a),
      update: (...a: unknown[]) => mockListUpdate(...a),
    },
    readingListItem: {
      findFirst: jest.fn().mockResolvedValue(null),
      aggregate: jest.fn().mockResolvedValue({ _max: { position: null } }),
      create: (...a: unknown[]) => mockItemCreate(...a),
      deleteMany: (...a: unknown[]) => mockItemDeleteMany(...a),
    },
    game: { findUnique: (...a: unknown[]) => mockGameFindUnique(...a) },
  },
}));
jest.mock("@/lib/slug", () => ({
  generateUniqueListSlug: async (_userId: string, name: string) => name.toLowerCase(),
}));
jest.mock("@/middleware/requireRole", () => ({
  requireAuth: async () => ({ session: { user: { id: "user-1" } }, error: null }),
}));
jest.mock("@/middleware/rateLimit", () => ({ rateLimit: jest.fn().mockResolvedValue(null) }));
jest.mock("@/middleware/csrfProtection", () => ({ csrfProtection: jest.fn().mockReturnValue(null) }));
jest.mock("@/middleware/validateBody", () => ({
  validateBody: async (req: Request) => ({ data: await req.json(), error: null }),
}));
jest.mock("@/lib/sentry", () => ({ captureError: jest.fn() }));

import { POST as addItem } from "@/app/api/user/lists/[id]/items/route";
import { PUT as updateList, DELETE as deleteList } from "@/app/api/user/lists/[id]/route";
import { ensureSystemLists } from "@/lib/systemLists";

const params = { params: Promise.resolve({ id: "list-1" }) };
const req = (body?: unknown) =>
  new Request("http://localhost/api/user/lists/list-1", {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
const owned = (systemType: string | null, kind = "GAMES") => ({ id: "list-1", userId: "user-1", systemType, kind });

beforeEach(() => {
  jest.clearAllMocks();
  mockItemCreate.mockResolvedValue({ id: "item-1" });
});

describe("ensureSystemLists", () => {
  it("creates only the lists the user is missing", async () => {
    mockListFindMany.mockResolvedValue([{ systemType: "PLAYED" }]);
    await ensureSystemLists("user-1");
    const { data, skipDuplicates } = mockListCreateMany.mock.calls[0][0];
    expect(data.map((l: { systemType: string }) => l.systemType)).toEqual(["FAVORITES", "WISHLIST"]);
    expect(skipDuplicates).toBe(true);
  });

  it("writes nothing when all three exist", async () => {
    mockListFindMany.mockResolvedValue([
      { systemType: "FAVORITES" },
      { systemType: "PLAYED" },
      { systemType: "WISHLIST" },
    ]);
    await ensureSystemLists("user-1");
    expect(mockListCreateMany).not.toHaveBeenCalled();
  });
});

describe("default list rules", () => {
  it("rejects articles", async () => {
    mockListFindUnique.mockResolvedValue(owned("FAVORITES"));
    const res = await addItem(req({ articleId: "a1" }), params);
    expect(res.status).toBe(400);
    expect(mockItemCreate).not.toHaveBeenCalled();
  });

  it("keeps games out of article lists and articles out of game lists", async () => {
    mockListFindUnique.mockResolvedValue(owned(null, "ARTICLES"));
    expect((await addItem(req({ gameId: "g1" }), params)).status).toBe(400);
    mockListFindUnique.mockResolvedValue(owned(null, "GAMES"));
    expect((await addItem(req({ articleId: "a1" }), params)).status).toBe(400);
    expect(mockItemCreate).not.toHaveBeenCalled();
  });

  it("marking a released game as played removes it from the wishlist", async () => {
    mockListFindUnique.mockResolvedValue(owned("PLAYED"));
    mockGameFindUnique.mockResolvedValue({ releaseDate: new Date("2020-01-01"), releaseStatus: "Released" });
    const res = await addItem(req({ gameId: "g1" }), params);
    expect(res.status).toBe(201);
    expect(mockItemDeleteMany).toHaveBeenCalledWith({
      where: { gameId: "g1", ReadingList: { userId: "user-1", systemType: "WISHLIST" } },
    });
  });

  it("can't mark an unreleased game as played", async () => {
    mockListFindUnique.mockResolvedValue(owned("PLAYED"));
    mockGameFindUnique.mockResolvedValue({ releaseDate: new Date("2999-01-01"), releaseStatus: null });
    const res = await addItem(req({ gameId: "g1" }), params);
    expect(res.status).toBe(400);
    expect(mockItemDeleteMany).not.toHaveBeenCalled();
    expect(mockItemCreate).not.toHaveBeenCalled();
  });

  it("can't be renamed or deleted, but can change visibility", async () => {
    mockListFindUnique.mockResolvedValue(owned("WISHLIST"));
    mockListUpdate.mockResolvedValue(owned("WISHLIST"));
    expect((await updateList(req({ name: "Mine" }), params)).status).toBe(400);
    expect((await deleteList(req(), params)).status).toBe(400);
    expect(mockListDelete).not.toHaveBeenCalled();
    expect((await updateList(req({ isPublic: true }), params)).status).toBe(200);
  });
});
