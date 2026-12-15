/**
 * Rewrites every game record in the Algolia "games" index from Postgres.
 *
 * - Does NOT clear the index: records are overwritten in place, so search keeps working throughout.
 * - Fixes stale facet data (gameModes, playerPerspectives, themes, esrbRating, collectionName).
 * - Raises maxValuesPerFacet so long lists (e.g. developers) aren't cut off at 100.
 *
 * Run from the backend folder:
 *   npx tsx --env-file=.env reindex-games.ts
 *
 * Add --dry to only print what it would do (no writes to Algolia).
 */
import { prisma } from "./src/lib/prisma";
import { algoliaClient, GAMES_INDEX } from "./src/lib/algolia";
import { bulkSyncGamesToAlgolia } from "./src/workers/algolia.worker";

const BATCH = 200;
const DRY = process.argv.includes("--dry");

async function facetSummary(label: string) {
  const r: any = await algoliaClient.searchSingleIndex({
    indexName: GAMES_INDEX,
    searchParams: { query: "", hitsPerPage: 0, facets: ["*"], maxValuesPerFacet: 1000 },
  });
  const f = r.facets ?? {};
  console.log(`\n[${label}] ${r.nbHits} records in "${GAMES_INDEX}"`);
  for (const k of ["gameModes", "playerPerspectives", "themes", "esrbRating", "collectionName", "developer", "tags"]) {
    const vals = f[k] ?? {};
    const n = Object.keys(vals).length;
    const top = Object.entries(vals as Record<string, number>)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([v, c]) => `${v}(${c})`)
      .join(", ");
    console.log(`  ${k.padEnd(20)} ${String(n).padStart(4)} values  ${top}`);
  }
}

async function main() {
  if (!process.env.ALGOLIA_APP_ID || !process.env.ALGOLIA_ADMIN_KEY) {
    throw new Error("ALGOLIA_APP_ID / ALGOLIA_ADMIN_KEY not set. Run with: npx tsx --env-file=.env reindex-games.ts");
  }
  console.log(`Algolia app: ${process.env.ALGOLIA_APP_ID}  index: ${GAMES_INDEX}${DRY ? "  (DRY RUN)" : ""}`);

  await facetSummary("before");

  const total = await prisma.game.count();
  console.log(`\nPostgres has ${total} games.`);
  if (DRY) {
    console.log("Dry run: nothing written.");
    return;
  }

  // 1) Let facets return more than 100 values (forwarded to the sort replicas).
  await algoliaClient.setSettings({
    indexName: GAMES_INDEX,
    indexSettings: { maxValuesPerFacet: 1000 },
    forwardToReplicas: true,
  });
  console.log("Set maxValuesPerFacet=1000");

  // 2) Re-sync all games in batches (upsert, no clear).
  let done = 0;
  let cursor: string | undefined;
  while (true) {
    const rows = await prisma.game.findMany({
      select: { id: true },
      take: BATCH,
      orderBy: { id: "asc" },
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    });
    if (rows.length === 0) break;
    cursor = rows[rows.length - 1].id;
    await bulkSyncGamesToAlgolia(rows.map((r) => r.id));
    done += rows.length;
    console.log(`  synced ${done}/${total}`);
    if (rows.length < BATCH) break;
  }

  // Algolia indexes asynchronously; give it a moment before checking.
  await new Promise((r) => setTimeout(r, 5000));
  await facetSummary("after");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed:", err);
    process.exit(1);
  });
