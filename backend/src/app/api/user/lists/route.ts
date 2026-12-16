import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/withRetry";
import { requireAuth } from "@/middleware/requireRole";
import { validateBody } from "@/middleware/validateBody";
import { csrfProtection } from "@/middleware/csrfProtection";
import { rateLimit } from "@/middleware/rateLimit";
import { generateUniqueListSlug } from "@/lib/slug";
import { ensureSystemLists } from "@/lib/systemLists";
import { z } from "zod";
import { captureError } from "@/lib/sentry";
import { successResponse, errorResponse } from "@/types";

export const runtime = "nodejs";

const createListSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional(),
  isPublic: z.boolean().optional(),
  kind: z.enum(["ARTICLES", "GAMES"]).optional(),
});

export async function GET(request: Request) {
  try {
    const rateLimitResponse = await rateLimit(request, "READ");
    if (rateLimitResponse) return rateLimitResponse;

    const { session, error } = await requireAuth();
    if (error) return error;

    await ensureSystemLists(session!.user.id);

    const lists = await withRetry(() =>
      prisma.readingList.findMany({
        where: { userId: session!.user.id },
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { Items: true } },
          // Newest game in the list, used as the cover on the game list cards.
          Items: {
            where: { gameId: { not: null } },
            orderBy: { addedAt: "desc" },
            take: 1,
            select: { Game: { select: { coverImageUrl: true } } },
          },
        },
      })
    );

    const normalized = lists.map((list) => {
      const { _count, Items, ...rest } = list;
      return { ...rest, itemCount: _count.Items, coverImageUrl: Items[0]?.Game?.coverImageUrl ?? null };
    });

    return NextResponse.json(successResponse(normalized));
  } catch (err) {
    captureError(err, { route: "GET /api/user/lists" });
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const csrf = csrfProtection(request);
    if (csrf) return csrf;

    const rateLimitResponse = await rateLimit(request, "WRITE");
    if (rateLimitResponse) return rateLimitResponse;

    const { session, error } = await requireAuth();
    if (error) return error;

    const { data, error: validationError } = await validateBody(request, createListSchema);
    if (validationError) return validationError;

    const slug = await generateUniqueListSlug(session!.user.id, data.name);

    const list = await withRetry(() =>
      prisma.readingList.create({
        data: {
          userId: session!.user.id,
          name: data.name,
          description: data.description,
          isPublic: data.isPublic ?? false,
          slug,
          kind: data.kind ?? "ARTICLES",
        },
      })
    );

    return NextResponse.json(successResponse({ ...list, itemCount: 0 }, "List created"), { status: 201 });
  } catch (err) {
    captureError(err, { route: "POST /api/user/lists" });
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
