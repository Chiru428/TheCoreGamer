import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/middleware/rateLimit";
import { requireRole } from "@/middleware/requireRole";
import { csrfProtection } from "@/middleware/csrfProtection";
import { captureError } from "@/lib/sentry";
import { successResponse, errorResponse } from "@/types";
import { logModerationAction } from "@/lib/moderation";
import { cacheDelete } from "@/lib/redis";
import { bustRatingsCache } from "@/lib/ratingsCache";
import { triggerFrontendRevalidation } from "@/lib/revalidate";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * DELETE /api/admin/ratings/[id]              removes the rating
 * DELETE /api/admin/ratings/[id]?reports=1    keeps it and dismisses its reports
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  const csrfError = csrfProtection(request);
  if (csrfError) return csrfError;
  try {
    const rateLimitResponse = await rateLimit(request, "WRITE");
    if (rateLimitResponse) return rateLimitResponse;

    const roleCheck = await requireRole(["EDITOR", "ADMIN"], request);
    if (roleCheck) return roleCheck;

    const { id } = await params;
    const rating = await prisma.userRating.findUnique({
      where: { id },
      include: { User: { select: { username: true } }, Game: { select: { slug: true } } },
    });
    if (!rating) return NextResponse.json(errorResponse("Review not found"), { status: 404 });

    const dismiss = new URL(request.url).searchParams.get("reports") === "1";
    if (dismiss) {
      await prisma.userRatingReport.deleteMany({ where: { userRatingId: id } });
    } else {
      await prisma.userRating.delete({ where: { id } });
    }

    const { auth } = await import("@/lib/auth");
    const session = await auth();
    await logModerationAction({
      action: dismiss ? "DISMISS_RATING_REPORTS" : "DELETE_RATING",
      targetType: "RATING",
      targetId: id,
      moderatorId: session?.user?.id,
    });

    if (!dismiss) {
      try {
        await bustRatingsCache(rating.Game.slug);
        await cacheDelete(`profile-summary:${rating.User.username}`);
        await triggerFrontendRevalidation(`/games/${rating.Game.slug}`);
      } catch {
        /* non-fatal */
      }
    }

    return NextResponse.json(successResponse(null, dismiss ? "Reports dismissed" : "Review deleted"));
  } catch (err) {
    captureError(err);
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
