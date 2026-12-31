import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/withRetry";
import { rateLimit } from "@/middleware/rateLimit";
import { requireAuth } from "@/middleware/requireRole";
import { csrfProtection } from "@/middleware/csrfProtection";
import { captureError } from "@/lib/sentry";
import { successResponse, errorResponse } from "@/types";

type Params = { params: Promise<{ slug: string; ratingId: string }> };

/**
 * POST /api/games/[slug]/ratings/[ratingId]/report
 * Flag a community rating for moderators. Signed-in users only, once per rating.
 */
export async function POST(request: NextRequest, { params }: Params) {
  const csrfError = csrfProtection(request);
  if (csrfError) return csrfError;
  try {
    const rateLimitResponse = await rateLimit(request, "WRITE");
    if (rateLimitResponse) return rateLimitResponse;

    const { session, error } = await requireAuth();
    if (error) return error;

    const { slug, ratingId } = await params;
    const rating = await withRetry(() =>
      prisma.userRating.findFirst({
        where: { id: ratingId, Game: { slug } },
        select: { userId: true },
      })
    );
    if (!rating) {
      return NextResponse.json(errorResponse("Review not found"), { status: 404 });
    }

    const reporterId = session!.user.id;
    if (rating.userId === reporterId) {
      return NextResponse.json(errorResponse("You can't report your own review"), { status: 400 });
    }

    await withRetry(() =>
      prisma.userRatingReport.upsert({
        where: { userRatingId_reporterId: { userRatingId: ratingId, reporterId } },
        create: { userRatingId: ratingId, reporterId },
        update: {},
      })
    );

    return NextResponse.json(successResponse(null, "Review reported"));
  } catch (err) {
    captureError(err);
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
