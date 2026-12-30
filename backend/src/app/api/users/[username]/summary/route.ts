import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/withRetry";
import { rateLimit } from "@/middleware/rateLimit";
import { captureError } from "@/lib/sentry";
import { requireAuth } from "@/middleware/requireRole";
import { successResponse, errorResponse } from "@/types";
import { cacheGet, cacheSet } from "@/lib/redis";
import { CACHE_TTL } from "@/lib/constants";

export const runtime = "nodejs";

interface Summary {
  id: string;
  profileVisibility: string;
  commentsCount: number;
  likesCount: number;
  reviewsCount: number;
  writtenReviewsCount: number;
}

/** What this visitor may see: a private member's activity counts go to that member only. */
async function forViewer<T extends Summary>(summary: T) {
  if (summary.profileVisibility !== "PRIVATE") return summary;
  const { session } = await requireAuth();
  if (session?.user?.id === summary.id) return summary;
  const { commentsCount, likesCount, reviewsCount, writtenReviewsCount, ...identity } = summary;
  return identity;
}

/**
 * GET /api/users/[username]/summary
 * Lightweight public profile stats for hover cards — avoids the heavy
 * article/rating/comment/bookmark payload of GET /api/users/[username].
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    const rateLimitResponse = await rateLimit(request, "READ");
    if (rateLimitResponse) return rateLimitResponse;

    const cacheKey = `profile-summary:${username}`;
    try {
      // The cache holds everything; it is trimmed per visitor on the way out.
      const cached = await cacheGet<Summary>(cacheKey);
      if (cached) return NextResponse.json(successResponse(await forViewer(cached)));
    } catch {
      /* intentionally empty */
    }

    const user = await withRetry(() =>
      prisma.user.findUnique({
        where: { username },
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          role: true,
          profileVisibility: true,
          authorBio: true,
          bio: true,
          expertise: true,
          createdAt: true,
        },
      })
    );

    if (!user) {
      return NextResponse.json(errorResponse("User not found"), { status: 404 });
    }

    const isStaff = ["AUTHOR", "EDITOR", "ADMIN"].includes(user.role);

    const [commentStats, reviewsCount, writtenReviewsCount, articlesCount, distinctTypes, articleLikesCount] = await Promise.all([
      withRetry(() =>
        prisma.comment.aggregate({
          where: { authorId: user.id, status: "APPROVED" },
          _count: { _all: true },
          _sum: { upvotes: true },
        })
      ),
      withRetry(() => prisma.userRating.count({ where: { userId: user.id } })),
      // Ratings that came with written text.
      withRetry(() =>
        prisma.userRating.count({ where: { userId: user.id, AND: [{ body: { not: null } }, { body: { not: "" } }] } })
      ),
      isStaff
        ? withRetry(() => prisma.article.count({ where: { authorId: user.id, status: "PUBLISHED" } }))
        : Promise.resolve(0),
      isStaff
        ? withRetry(() => prisma.article.findMany({
            where: { authorId: user.id, status: "PUBLISHED" },
            distinct: ['contentType'],
            select: { contentType: true }
          }))
        : Promise.resolve([]),
      // Hearts on their published articles (not upvotes on their comments).
      isStaff
        ? withRetry(() =>
            prisma.articleReaction.count({ where: { type: "LIKE", Article: { authorId: user.id, status: "PUBLISHED" } } })
          )
        : Promise.resolve(0),
    ]);

    const summary = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isStaff,
      profileVisibility: isStaff ? "PUBLIC" : user.profileVisibility || "PUBLIC",
      // Only staff have a public bio (the author bio).
      bio: isStaff ? user.authorBio || null : null,
      headline: isStaff ? user.bio || null : null,
      expertise: user.expertise,
      commentsCount: commentStats._count._all,
      likesCount: commentStats._sum.upvotes ?? 0,
      reviewsCount,
      writtenReviewsCount,
      joinedAt: user.createdAt,
      articlesCount,
      articleLikesCount,
      availableContentTypes: (distinctTypes as any[]).map(t => t.contentType),
    };

    try {
      await cacheSet(cacheKey, summary, CACHE_TTL.SHORT);
    } catch {
      /* intentionally empty */
    }

    return NextResponse.json(successResponse(await forViewer(summary)));
  } catch (err) {
    captureError(err, { route: `GET /api/users/${username}/summary` });
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
