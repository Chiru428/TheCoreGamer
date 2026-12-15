/**
 * Tests for POST /api/games/[slug]/ratings and the release-status rules:
 * ratings/reviews are only accepted once a game is released.
 */

// ── Prisma mock ──────────────────────────────────────────────────────────────
const mockGameFindUnique = jest.fn();
const mockRatingUpsert = jest.fn();
const mockRatingDeleteMany = jest.fn();
jest.mock("@/lib/prisma", () => ({
  prisma: {
    game: { findUnique: (...args: unknown[]) => mockGameFindUnique(...args) },
    userRating: {
      upsert: (...args: unknown[]) => mockRatingUpsert(...args),
      deleteMany: (...args: unknown[]) => mockRatingDeleteMany(...args),
    },
  },
}));

// ── Auth / validation / infra mocks ──────────────────────────────────────────
const mockRequireAuth = jest.fn();
jest.mock("@/middleware/requireRole", () => ({
  requireAuth: () => mockRequireAuth(),
}));
jest.mock("@/middleware/validateBody", () => ({
  validateBody: async (req: Request) => ({ data: await req.json(), error: null }),
}));
jest.mock("@/middleware/csrfProtection", () => ({
  csrfProtection: jest.fn().mockReturnValue(null),
}));
jest.mock("@/middleware/rateLimit", () => ({
  rateLimit: jest.fn().mockResolvedValue(null),
}));
jest.mock("@/lib/sentry", () => ({ captureError: jest.fn() }));
const mockCacheDelete = jest.fn().mockResolvedValue(undefined);
jest.mock("@/lib/redis", () => ({
  cacheGet: jest.fn(),
  cacheSet: jest.fn(),
  cacheDelete: (...args: unknown[]) => mockCacheDelete(...args),
}));
const mockRevalidate = jest.fn().mockResolvedValue(undefined);
jest.mock("@/lib/revalidate", () => ({
  triggerFrontendRevalidation: (...args: unknown[]) => mockRevalidate(...args),
}));

import { POST, DELETE } from "@/app/api/games/[slug]/ratings/route";
import { isGameReleased, getDisplayReleaseStatus } from "@/lib/gameRelease";
import { NextRequest } from "next/server";

const DAY = 24 * 60 * 60 * 1000;
const past = new Date(Date.now() - 30 * DAY);
const future = new Date(Date.now() + 30 * DAY);

function makePost(body: Record<string, unknown>): NextRequest {
  return new NextRequest("http://localhost/api/games/test-game/ratings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
const params = { params: Promise.resolve({ slug: "test-game" }) };

describe("isGameReleased", () => {
  it("is released when the date has passed and status is Released", () => {
    expect(isGameReleased({ releaseDate: past, releaseStatus: "Released" })).toBe(true);
  });

  it("is NOT released when the release date is in the future", () => {
    expect(isGameReleased({ releaseDate: future, releaseStatus: "Released" })).toBe(false);
    expect(isGameReleased({ releaseDate: future, releaseStatus: "Coming Soon" })).toBe(false);
  });

  it("is NOT released when there is no release date (shown as Coming Soon)", () => {
    expect(isGameReleased({ releaseDate: null, releaseStatus: "Released" })).toBe(false);
    expect(isGameReleased({ releaseDate: null, releaseStatus: null })).toBe(false);
  });

  it("treats a past date with a stale 'Coming Soon' flag as released", () => {
    expect(getDisplayReleaseStatus({ releaseDate: past, releaseStatus: "Coming Soon" })).toBe("Released");
    expect(isGameReleased({ releaseDate: past, releaseStatus: "Coming Soon" })).toBe(true);
  });

  it("blocks Rumored and Cancelled games even with a past date", () => {
    expect(isGameReleased({ releaseDate: past, releaseStatus: "Cancelled" })).toBe(false);
    expect(isGameReleased({ releaseDate: past, releaseStatus: "Rumored" })).toBe(false);
  });

  it("allows playable pre-release builds (Early Access, Beta, Alpha)", () => {
    for (const status of ["Early Access", "Beta", "Alpha"]) {
      expect(isGameReleased({ releaseDate: past, releaseStatus: status })).toBe(true);
    }
  });

  it("accepts ISO date strings", () => {
    expect(isGameReleased({ releaseDate: past.toISOString(), releaseStatus: "Released" })).toBe(true);
    expect(isGameReleased({ releaseDate: future.toISOString(), releaseStatus: "Released" })).toBe(false);
  });
});

describe("POST /api/games/[slug]/ratings", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ session: { user: { id: "user-1" } }, error: null });
    mockRatingUpsert.mockResolvedValue({
      id: "r1",
      userId: "user-1",
      gameId: "game-1",
      score: 8,
      body: null,
      User: { id: "user-1", username: "u", displayName: "U", avatarUrl: null },
    });
  });

  it("saves a rating for a released game", async () => {
    mockGameFindUnique.mockResolvedValue({ id: "game-1", releaseDate: past, releaseStatus: "Released" });
    const res = await POST(makePost({ score: 8 }), params);
    expect(res.status).toBe(201);
    expect(mockRatingUpsert).toHaveBeenCalledTimes(1);
  });

  it("clears the cached game hub and revalidates the game page so the average is not stale", async () => {
    mockGameFindUnique.mockResolvedValue({ id: "game-1", releaseDate: past, releaseStatus: "Released" });
    await POST(makePost({ score: 8 }), params);
    expect(mockCacheDelete).toHaveBeenCalledWith("game:test-game:ratings:agg");
    expect(mockCacheDelete).toHaveBeenCalledWith("game:hub:test-game");
    expect(mockRevalidate).toHaveBeenCalledWith("/games/test-game");
  });

  it("rejects ratings with 403 for a game that is not yet released", async () => {
    mockGameFindUnique.mockResolvedValue({ id: "game-1", releaseDate: future, releaseStatus: "Coming Soon" });
    const res = await POST(makePost({ score: 8, body: "Can't wait" }), params);
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/released/i);
    expect(mockRatingUpsert).not.toHaveBeenCalled();
  });

  it("rejects ratings for a game with no release date", async () => {
    mockGameFindUnique.mockResolvedValue({ id: "game-1", releaseDate: null, releaseStatus: "Released" });
    const res = await POST(makePost({ score: 5 }), params);
    expect(res.status).toBe(403);
    expect(mockRatingUpsert).not.toHaveBeenCalled();
  });

  it("returns 404 for an unknown game", async () => {
    mockGameFindUnique.mockResolvedValue(null);
    const res = await POST(makePost({ score: 8 }), params);
    expect(res.status).toBe(404);
  });

  it("returns the auth error when not signed in", async () => {
    const { NextResponse } = jest.requireActual("next/server");
    mockRequireAuth.mockResolvedValue({ session: null, error: NextResponse.json({ success: false }, { status: 401 }) });
    const res = await POST(makePost({ score: 8 }), params);
    expect(res.status).toBe(401);
    expect(mockGameFindUnique).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/games/[slug]/ratings", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ session: { user: { id: "user-1" } }, error: null });
    mockGameFindUnique.mockResolvedValue({ id: "game-1" });
    mockRatingDeleteMany.mockResolvedValue({ count: 1 });
  });

  it("removes the rating, clears the cached game hub and revalidates the game page", async () => {
    const req = new NextRequest("http://localhost/api/games/test-game/ratings", { method: "DELETE" });
    const res = await DELETE(req, params);
    expect(res.status).toBe(200);
    expect(mockRatingDeleteMany).toHaveBeenCalledWith({ where: { userId: "user-1", gameId: "game-1" } });
    // Regression: the deleted rating kept showing in the Players tile until these caches expired
    expect(mockCacheDelete).toHaveBeenCalledWith("game:hub:test-game");
    expect(mockRevalidate).toHaveBeenCalledWith("/games/test-game");
  });
});
