/**
 * Release-status rules shared by the ratings API.
 *
 * MUST stay in sync with frontend/lib/gameRelease.ts — the game page shows the
 * same status the API enforces.
 *
 * A game counts as "not released" (so it cannot be rated or reviewed) when:
 *  - it has no release date, or the release date is in the future, or
 *  - IGDB marks it Rumored or Cancelled.
 * Alpha / Beta / Early Access / Offline builds are playable, so they can be rated.
 */

/** Statuses that mean "nobody can play this yet (or ever)". */
const UNRELEASED_STATUSES = new Set(["Coming Soon", "Rumored", "Cancelled"]);

export interface ReleaseInfo {
  releaseDate: Date | string | null;
  releaseStatus: string | null;
}

/** The status the site displays for a game (mirrors the game hero). */
export function getDisplayReleaseStatus(game: ReleaseInfo, now: number = Date.now()): string | null {
  if (!game.releaseDate) return "Coming Soon";
  const releaseTime = new Date(game.releaseDate).getTime();
  if (releaseTime > now) return "Coming Soon";
  // Release date has passed: a stale "Coming Soon" flag no longer applies.
  if (game.releaseStatus === "Coming Soon") return "Released";
  return game.releaseStatus;
}

export function isGameReleased(game: ReleaseInfo, now: number = Date.now()): boolean {
  const status = getDisplayReleaseStatus(game, now);
  return !(status && UNRELEASED_STATUSES.has(status));
}
