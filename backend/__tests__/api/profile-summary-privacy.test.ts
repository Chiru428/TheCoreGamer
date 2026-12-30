/** GET /api/users/[username]/summary must not hand a private member's counts to others. */

const mockFindUnique = jest.fn();
jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: (...args: unknown[]) => mockFindUnique(...args) },
    comment: { aggregate: jest.fn().mockResolvedValue({ _count: { _all: 4 }, _sum: { upvotes: 7 } }) },
    userRating: { count: jest.fn().mockResolvedValue(3) },
    article: { count: jest.fn(), findMany: jest.fn() },
  },
}));
const mockRequireAuth = jest.fn();
jest.mock("@/middleware/requireRole", () => ({ requireAuth: () => mockRequireAuth() }));
jest.mock("@/middleware/rateLimit", () => ({ rateLimit: jest.fn().mockResolvedValue(null) }));
jest.mock("@/lib/sentry", () => ({ captureError: jest.fn() }));
jest.mock("@/lib/redis", () => ({ cacheGet: jest.fn().mockResolvedValue(null), cacheSet: jest.fn() }));

import { GET } from "@/app/api/users/[username]/summary/route";
import { NextRequest } from "next/server";

const COUNTS = ["commentsCount", "likesCount", "reviewsCount", "writtenReviewsCount"];

async function summaryFor(viewerId: string | null, profileVisibility: "PUBLIC" | "PRIVATE") {
  mockFindUnique.mockResolvedValue({ id: "owner", username: "sam", displayName: "Sam", role: "USER", profileVisibility, expertise: [] });
  mockRequireAuth.mockResolvedValue({ session: viewerId ? { user: { id: viewerId } } : null });
  const res = await GET(new NextRequest("http://localhost/api/users/sam/summary"), {
    params: Promise.resolve({ username: "sam" }),
  });
  return (await res.json()).data;
}

describe("profile summary privacy", () => {
  it.each([null, "someone-else"])("leaves the counts out of a private profile for viewer %s", async (viewer) => {
    const data = await summaryFor(viewer, "PRIVATE");
    expect(data.displayName).toBe("Sam");
    COUNTS.forEach((key) => expect(data).not.toHaveProperty(key));
  });

  it("gives the owner of a private profile their own counts", async () => {
    expect(await summaryFor("owner", "PRIVATE")).toMatchObject({ commentsCount: 4, likesCount: 7 });
  });

  it("sends the counts of a public profile to anyone", async () => {
    expect(await summaryFor(null, "PUBLIC")).toMatchObject({ commentsCount: 4, likesCount: 7, reviewsCount: 3 });
  });
});
