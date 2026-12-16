import { prisma } from "./prisma";
import { withRetry } from "./withRetry";
import { generateUniqueListSlug } from "./slug";

/** The built-in game lists every user gets. */
const SYSTEM_LISTS = [
  { systemType: "FAVORITES", name: "Favorites" },
  { systemType: "PLAYED", name: "Played" },
  { systemType: "WISHLIST", name: "Wishlist" },
] as const;

/**
 * Create any built-in list the user doesn't have yet. Called on first use rather than at
 * sign-up, so existing accounts get them too.
 */
export async function ensureSystemLists(userId: string): Promise<void> {
  const existing = await withRetry(() =>
    prisma.readingList.findMany({
      where: { userId, systemType: { not: null } },
      select: { systemType: true },
    })
  );
  const have = new Set(existing.map((l) => l.systemType));
  const missing = SYSTEM_LISTS.filter((l) => !have.has(l.systemType));
  if (missing.length === 0) return;

  // The user may already own a list with the same name, so slugs are made unique.
  const data = await Promise.all(
    missing.map(async (l) => ({ ...l, kind: "GAMES" as const, userId, slug: await generateUniqueListSlug(userId, l.name) }))
  );
  // skipDuplicates: two requests can arrive together on first use.
  await withRetry(() => prisma.readingList.createMany({ data, skipDuplicates: true }));
}
