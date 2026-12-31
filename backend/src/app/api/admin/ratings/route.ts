import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/withRetry";
import { rateLimit } from "@/middleware/rateLimit";
import { requireRole } from "@/middleware/requireRole";
import { captureError } from "@/lib/sentry";
import { parsePagination, buildPaginationMeta, successResponse, errorResponse } from "@/types";

/**
 * GET /api/admin/ratings?status=REPORTED|ALL
 * Community ratings for moderation; reported ones (the default) with the most reports first.
 */
export async function GET(request: NextRequest) {
  try {
    const rateLimitResponse = await rateLimit(request, "READ");
    if (rateLimitResponse) return rateLimitResponse;

    const roleCheck = await requireRole(["EDITOR", "ADMIN"], request);
    if (roleCheck) return roleCheck;

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(searchParams);
    const reportedOnly = searchParams.get("status") !== "ALL";
    const where = reportedOnly ? { Reports: { some: {} } } : {};

    const [ratings, total] = await withRetry(() =>
      Promise.all([
        prisma.userRating.findMany({
          where,
          skip,
          take: limit,
          orderBy: reportedOnly
            ? [{ Reports: { _count: "desc" as const } }, { createdAt: "desc" as const }]
            : [{ createdAt: "desc" as const }],
          include: {
            User: { select: { username: true } },
            Game: { select: { title: true, slug: true } },
            _count: { select: { Reports: true } },
          },
        }),
        prisma.userRating.count({ where }),
      ])
    );

    const items = ratings.map((r) => ({
      id: r.id,
      score: r.score,
      body: r.body,
      createdAt: r.createdAt,
      username: r.User.username,
      gameTitle: r.Game.title,
      gameSlug: r.Game.slug,
      reportCount: r._count.Reports,
    }));

    return NextResponse.json(
      successResponse(items, undefined, buildPaginationMeta(page, limit, total))
    );
  } catch (err) {
    captureError(err);
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
