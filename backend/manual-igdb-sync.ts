/**
 * manual-igdb-sync.ts
 *
 * Mirrors the igdb.worker.ts `handleNightlySync()` logic exactly —
 * run this manually every 3 days while the Render worker is on hold.
 *
 * What it does:
 *   1. Sweeps "Coming Soon" games whose releaseDate has passed → marks as "Released"
 *   2. Refreshes totalRating/totalRatingCount (blended) and aggregatedRating/
 *      aggregatedRatingCount (critics) for every game that has an igdbId
 *   3. Clears the cached game pages of changed games, then syncs them to Algolia in batches
 *
 * Usage (from the backend/ directory):
 *   npx tsx --env-file=.env manual-igdb-sync.ts          (normal run)
 *   npx tsx --env-file=.env manual-igdb-sync.ts --force  (also flush every game's cached page)
 *
 * Rate limit note:
 *   Ratings are fetched 500 games per request (1 s between requests), well under
 *   the IGDB free tier limit of 4 req/s.
 */

import { prisma } from './src/lib/prisma';
import { getIGDBRatingsBatch, buildRatingUpdate, hasRatingChanged } from './src/lib/igdb';
import { cacheDelete, cacheDeletePattern } from './src/lib/redis';
import { triggerFrontendRevalidationBatch } from './src/lib/revalidate';
import type { IGDBRatingsRow } from './src/lib/igdb';
import { algoliaClient, GAMES_INDEX } from './src/lib/algolia';

const SYNC_BATCH_SIZE = 50;   // games per Algolia save
const IGDB_BATCH_SIZE = 500;  // IGDB Apicalypse hard limit per request
const FORCE = process.argv.includes('--force'); // also clear cached pages of unchanged games

// ── Algolia helpers (inline — no BullMQ queue needed) ────────────────────────

async function buildGameRecord(gameId: string) {
  // platforms and genres are plain String[] columns on Game — no join table
  const game = await prisma.game.findUnique({
    where: { id: gameId },
  });
  if (!game) return null;

  return {
    objectID: `game_${game.id}`,
    title: game.title,
    slug: game.slug,
    developer: game.developer ?? null,
    publisher: game.publisher ?? null,
    coverImageUrl: game.coverImageUrl ?? null,
    releaseStatus: game.releaseStatus ?? null,
    releaseDate: game.releaseDate ? Math.floor(new Date(game.releaseDate).getTime() / 1000) : null,
    releaseYear: game.releaseDate ? new Date(game.releaseDate).getFullYear() : null,
    platforms: game.platforms,
    genres:    game.genres,
    totalRating:      game.totalRating      ?? null,
    totalRatingCount: game.totalRatingCount ?? null,
  };
}

async function bulkSyncToAlgolia(gameIds: string[]) {
  const records = (await Promise.all(gameIds.map(buildGameRecord))).filter(Boolean);
  if (records.length === 0) return;
  try {
    await algoliaClient.saveObjects({ indexName: GAMES_INDEX, objects: records as any[] });
    console.log(`[ManualIGDB] Algolia: synced ${records.length} game(s)`);
  } catch (err) {
    console.warn('[ManualIGDB] Algolia batch sync failed:', err);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function run() {
  console.log('[ManualIGDB] Starting IGDB sync (mirrors worker nightly-sync)');

  // ── Step 1: Sweep stale "Coming Soon" → "Released" ────────────────────────
  try {
    const staleGames = await prisma.game.findMany({
      where: {
        releaseStatus: 'Coming Soon',
        releaseDate: { lte: new Date() },
      },
      select: { id: true, slug: true, title: true },
    });

    if (staleGames.length > 0) {
      const staleIds = staleGames.map((g) => g.id);
      await prisma.game.updateMany({
        where: { id: { in: staleIds } },
        data: { releaseStatus: 'Released' },
      });
      console.log(
        `[ManualIGDB] Marked ${staleIds.length} game(s) as "Released": ` +
          staleGames.map((g) => `"${g.title}"`).join(', ')
      );
      // The status is embedded in the cached game page, so drop it and rebuild the page
      await Promise.allSettled(staleGames.map((g) => cacheDelete(`game:hub:${g.slug}`)));
      await triggerFrontendRevalidationBatch(staleGames.map((g) => `/games/${g.slug}`));
      // Sync status changes to Algolia too
      await bulkSyncToAlgolia(staleIds);
    } else {
      console.log('[ManualIGDB] No stale "Coming Soon" games found.');
    }
  } catch (err) {
    console.warn('[ManualIGDB] Failed to sweep stale Coming Soon games:', err);
  }

  // ── Step 2: Refresh ratings for all games with an igdbId ──────────────────
  // Same as the worker: ONE lightweight request per 500 games, fetching only the
  // four rating fields, written to their own columns via buildRatingUpdate().
  // Only games whose ratings changed are written; for those the cached game page
  // (Redis hub payload + frontend ISR) is cleared so the new scores show up.
  // `--force` also clears the cached page of every game, even if its ratings did not change
  // (use it once to flush stale game pages left behind by an earlier sync).
  const allGames = await prisma.game.findMany({
    where: { igdbId: { not: null } },
    select: {
      id: true,
      igdbId: true,
      slug: true,
      title: true,
      totalRating: true,
      totalRatingCount: true,
      aggregatedRating: true,
      aggregatedRatingCount: true,
    },
    orderBy: { id: 'asc' },
  });

  let refreshed = 0;
  let unchanged = 0;
  let failed = 0;
  let notFound = 0;
  const changedGames: { id: string; slug: string }[] = [];

  for (let i = 0; i < allGames.length; i += IGDB_BATCH_SIZE) {
    const chunk = allGames.slice(i, i + IGDB_BATCH_SIZE);
    const igdbIds = chunk.map((g) => g.igdbId!).filter((id): id is number => id != null);

    let ratingsMap: Map<number, IGDBRatingsRow>;
    try {
      const ratings = await getIGDBRatingsBatch(igdbIds);
      ratingsMap = new Map(ratings.map((r) => [r.id, r]));
    } catch (err) {
      failed += chunk.length;
      console.warn(`[ManualIGDB] Batch failed (games ${i}–${i + chunk.length}):`, err);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      continue;
    }

    for (const game of chunk) {
      const rating = game.igdbId ? ratingsMap.get(game.igdbId) : undefined;
      if (!rating) {
        notFound++;
        if (FORCE) changedGames.push({ id: game.id, slug: game.slug });
        continue;
      }

      // Fields IGDB did not return are omitted, so existing values are never wiped
      const data = buildRatingUpdate(rating);
      const changed = hasRatingChanged(game, data);
      if (!changed) {
        unchanged++;
        if (FORCE) changedGames.push({ id: game.id, slug: game.slug });
        continue;
      }

      try {
        await prisma.game.update({ where: { id: game.id }, data });
        changedGames.push({ id: game.id, slug: game.slug });
        refreshed++;
        console.log(
          `[ManualIGDB] UPDATED "${game.title}" — total: ${data.totalRating?.toFixed(1) ?? 'n/a'} (${data.totalRatingCount ?? 0}), ` +
            `critics: ${data.aggregatedRating?.toFixed(1) ?? 'n/a'} (${data.aggregatedRatingCount ?? 0})`
        );
      } catch (err) {
        failed++;
        console.warn(`[ManualIGDB] FAIL "${game.title}":`, err);
      }
    }

    console.log(`[ManualIGDB] Batch complete: ${Math.min(i + IGDB_BATCH_SIZE, allGames.length)} / ${allGames.length} games`);

    // IGDB free tier: 4 req/s — 1 s between batch calls is plenty
    if (i + IGDB_BATCH_SIZE < allGames.length) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  // ── Step 3: Clear cached game pages, then flush changed games to Algolia ───
  if (changedGames.length > 0) {
    await Promise.allSettled(changedGames.map((g) => cacheDelete(`game:hub:${g.slug}`)));
    await cacheDeletePattern('games:list:*');
    await triggerFrontendRevalidationBatch(changedGames.map((g) => `/games/${g.slug}`));
    console.log(`[ManualIGDB] Cleared cached pages for ${changedGames.length} game(s).`);

    for (let j = 0; j < changedGames.length; j += SYNC_BATCH_SIZE) {
      await bulkSyncToAlgolia(changedGames.slice(j, j + SYNC_BATCH_SIZE).map((g) => g.id));
    }
  }

  console.log(
    `[ManualIGDB] Done. Updated: ${refreshed}, Unchanged: ${unchanged}, Not on IGDB: ${notFound}, Failed: ${failed}  ` +
      `(of ${allGames.length} games with an igdbId; games without an igdbId are not processed)`
  );

  process.exit(0);
}

run().catch((err) => {
  console.error('[ManualIGDB] Fatal error:', err);
  process.exit(1);
});
