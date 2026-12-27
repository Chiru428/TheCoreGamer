import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/withRetry";
import { requireAuth } from "@/middleware/requireRole";
import { rateLimit } from "@/middleware/rateLimit";
import { ensureSystemLists } from "@/lib/systemLists";
import { captureError } from "@/lib/sentry";
import { successResponse, errorResponse } from "@/types";

export const runtime = "nodejs";

/**
 * GET /api/user/lists/membership?articleId=…  (or ?gameId=…)
 *
 * For the "Add to list" dropdown: returns each of the signed-in user's lists together
 * with the id of the item that holds this article/game (or null). One query replaces
 * "fetch all lists, then fetch the full detail of every list" — which loaded every
 * item with its article, author and tags just to test membership.
 *
 * For a game, only the built-in game lists are returned (created on first use); for an article,
 * only the user's own lists.
 *
 * Response: [{ id, name, systemType, itemId }]  (newest list first, same order as GET /api/user/lists)
 */
export async function GET(request: Request) {
  try {
    const rateLimitResponse = await rateLimit(request, "READ");
    if (rateLimitResponse) return rateLimitResponse;

    const { session, error } = await requireAuth();
    if (error) return error;

    const params = new URL(request.url).searchParams;
    const articleId = params.get("articleId") || undefined;
    const gameId = params.get("gameId") || undefined;

    if (!articleId && !gameId) {
      return NextResponse.json(errorResponse("articleId or gameId is required"), { status: 400 });
    }

    if (gameId) await ensureSystemLists(session!.user.id);

    const lists = await withRetry(() =>
      prisma.readingList.findMany({
        where: { userId: session!.user.id, systemType: gameId ? { not: null } : null },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          systemType: true,
          Items: {
            where: {
              OR: [
                ...(articleId ? [{ articleId }] : []),
                ...(gameId ? [{ gameId }] : []),
              ],
            },
            select: { id: true },
            take: 1,
          },
        },
      })
    );

    return NextResponse.json(
      successResponse(
        lists.map((l) => ({ id: l.id, name: l.name, systemType: l.systemType, itemId: l.Items[0]?.id ?? null }))
      )
    );
  } catch (err) {
    captureError(err, { route: "GET /api/user/lists/membership" });
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
