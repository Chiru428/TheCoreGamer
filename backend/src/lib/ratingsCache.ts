import { cacheDelete } from "@/lib/redis";

// Bust all known rating cache keys for a slug atomically — plus everything that embeds
// the rating average/count: the cached game hub payload (game:hub:<slug>, which carries
// userRatings) and the frontend ISR page. Without these, a deleted or changed rating kept
// showing on the game page until the caches expired.
// Using explicit deletes instead of pattern scan (cacheDeletePattern via
// redis.keys() is unreliable on Upstash REST tier — often returns empty).
export async function bustRatingsCache(slug: string) {
  // Bust agg key
  await cacheDelete(`game:${slug}:ratings:agg`);
  // Cached game hub payload (includes userRatings.average / count)
  await cacheDelete(`game:hub:${slug}`);
  // Bust common paginated keys (pages 1-5, default limits 10 & 50)
  const pageLimits = [
    [1, 10], [1, 50], [2, 10], [2, 50], [3, 10], [3, 50],
    [4, 10], [4, 50], [5, 10], [5, 50],
  ];
  await Promise.all(
    pageLimits.map(([p, l]) => cacheDelete(`game:${slug}:ratings:p${p}:l${l}`))
  );
}
