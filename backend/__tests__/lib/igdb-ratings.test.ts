/**
 * Tests for the IGDB nightly rating sync helpers:
 * - getIGDBRatingsBatch requests all four rating fields
 * - buildRatingUpdate maps each IGDB field to its own Game column and never
 *   overwrites an existing value with null when IGDB returns nothing
 */

// ── Mocks for igdb.ts's imports (no Redis / real logger / generated client) ──
jest.mock("@/lib/redis", () => ({
  redis: { get: jest.fn(), set: jest.fn() },
  cacheGet: jest.fn(),
}));
jest.mock("@/lib/logger", () => ({
  logger: { info: jest.fn(), debug: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

import { buildRatingUpdate, getIGDBRatingsBatch, hasRatingChanged } from "@/lib/igdb";

describe("buildRatingUpdate", () => {
  it("maps total_* and aggregated_* to their own columns", () => {
    expect(
      buildRatingUpdate({
        id: 1,
        total_rating: 91.2,
        total_rating_count: 340,
        aggregated_rating: 88.5,
        aggregated_rating_count: 52,
      })
    ).toEqual({
      totalRating: 91.2,
      totalRatingCount: 340,
      aggregatedRating: 88.5,
      aggregatedRatingCount: 52,
    });
  });

  it("does not write critic scores into the total columns (regression)", () => {
    const update = buildRatingUpdate({ id: 2, aggregated_rating: 80, aggregated_rating_count: 10 });
    expect(update).toEqual({ aggregatedRating: 80, aggregatedRatingCount: 10 });
    expect(update).not.toHaveProperty("totalRating");
    expect(update).not.toHaveProperty("totalRatingCount");
  });

  it("omits fields IGDB did not return instead of nulling them", () => {
    expect(buildRatingUpdate({ id: 3 })).toEqual({});
    expect(buildRatingUpdate({ id: 4, total_rating: 70, total_rating_count: 5 })).toEqual({
      totalRating: 70,
      totalRatingCount: 5,
    });
  });

  it("keeps a legitimate score of 0", () => {
    expect(buildRatingUpdate({ id: 5, total_rating: 0, total_rating_count: 0 })).toEqual({
      totalRating: 0,
      totalRatingCount: 0,
    });
  });
});

describe("hasRatingChanged", () => {
  const stored = { totalRating: 90, totalRatingCount: 100, aggregatedRating: 85, aggregatedRatingCount: 12 };

  it("is false when every returned field already matches the stored value", () => {
    expect(hasRatingChanged(stored, { totalRating: 90, aggregatedRating: 85 })).toBe(false);
    expect(hasRatingChanged(stored, { ...stored })).toBe(false);
  });

  it("is false for an empty update (IGDB returned no rating data)", () => {
    expect(hasRatingChanged(stored, {})).toBe(false);
  });

  it("is true when any single field differs", () => {
    expect(hasRatingChanged(stored, { totalRatingCount: 101 })).toBe(true);
    expect(hasRatingChanged(stored, { aggregatedRating: 86 })).toBe(true);
  });

  it("is true when a stored null gets its first value (e.g. a game gains a critic score)", () => {
    const noCritics = { ...stored, aggregatedRating: null, aggregatedRatingCount: null };
    expect(hasRatingChanged(noCritics, { aggregatedRating: 77, aggregatedRatingCount: 3 })).toBe(true);
  });
});

describe("getIGDBRatingsBatch", () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
    jest.clearAllMocks();
  });

  it("returns [] without calling IGDB for an empty id list", async () => {
    global.fetch = jest.fn() as unknown as typeof fetch;
    await expect(getIGDBRatingsBatch([])).resolves.toEqual([]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("requests all four rating fields", async () => {
    // Token comes from the redis cache mock; the games request is the one we inspect.
    const { cacheGet } = jest.requireMock("@/lib/redis") as { cacheGet: jest.Mock };
    cacheGet.mockResolvedValue("test-token");
    process.env.TWITCH_CLIENT_ID = process.env.TWITCH_CLIENT_ID || "id";
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
    global.fetch = fetchMock as unknown as typeof fetch;

    await getIGDBRatingsBatch([10, 20]);

    const gamesCall = fetchMock.mock.calls.find(([url]) => String(url).includes("/games"));
    expect(gamesCall).toBeDefined();
    const body = String((gamesCall![1] as { body: string }).body);
    expect(body).toContain("aggregated_rating");
    expect(body).toContain("aggregated_rating_count");
    expect(body).toContain("total_rating");
    expect(body).toContain("total_rating_count");
    expect(body).toContain("where id = (10,20)");
  });
});
