import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/withRetry";
import { rateLimit } from "@/middleware/rateLimit";
import { captureError } from "@/lib/sentry";
import { successResponse, errorResponse } from "@/types";

export const runtime = "nodejs";

const STAFF_ROLES = ["AUTHOR", "EDITOR", "ADMIN"];

/** List entries a visitor can see: games, and articles that are published. */
const VISIBLE_ITEM = { OR: [{ gameId: { not: null } }, { Article: { status: "PUBLISHED" as const } }] };

/**
 * GET /api/users/[username]/lists
 * A user's public lists for their profile page. Not cached, so making a list or
 * a profile private takes effect on the next request.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    const rateLimitResponse = await rateLimit(request, "READ");
    if (rateLimitResponse) return rateLimitResponse;

    const user = await withRetry(() =>
      prisma.user.findUnique({
        where: { username },
        select: { id: true, profileVisibility: true, role: true },
      })
    );

    if (!user) {
      return NextResponse.json(errorResponse("User not found"), { status: 404 });
    }

    // Staff are always public. A private member shows no lists, to themselves
    // included, so their page previews what visitors get.
    if (user.profileVisibility === "PRIVATE" && !STAFF_ROLES.includes(user.role)) {
      return NextResponse.json(successResponse([]));
    }

    const lists = await withRetry(() =>
      prisma.readingList.findMany({
        where: { userId: user.id, isPublic: true, Items: { some: VISIBLE_ITEM } },
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { Items: { where: VISIBLE_ITEM } } },
          Items: {
            where: VISIBLE_ITEM,
            orderBy: { addedAt: "desc" },
            take: 3,
            select: { Game: { select: { coverImageUrl: true } }, Article: { select: { featuredImageUrl: true } } },
          },
        },
      })
    );

    return NextResponse.json(
      successResponse(
        lists.map(({ _count, Items, userId, ...list }) => ({
          ...list,
          itemCount: _count.Items,
          coverImageUrls: Items.map((i) => i.Game?.coverImageUrl ?? i.Article?.featuredImageUrl ?? null),
        }))
      )
    );
  } catch (err) {
    captureError(err, { route: `GET /api/users/${username}/lists` });
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
