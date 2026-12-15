/**
 * Release-status rules for the game page.
 *
 * MUST stay in sync with backend/src/lib/gameRelease.ts — the API enforces the
 * same rule, so the UI never offers an action the server will reject.
 *
 * A game counts as "not released" (no ratings or reviews yet) when:
 *  - it has no release date, or the release date is in the future, or
 *  - IGDB marks it Rumored or Cancelled.
 * Alpha / Beta / Early Access / Offline builds are playable, so they can be rated.
 */

const UNRELEASED_STATUSES = new Set(['Coming Soon', 'Rumored', 'Cancelled']);

interface ReleaseInfo {
  releaseDate: string | null;
  releaseStatus?: string | null;
}

/** The status shown on the game page. */
export function getDisplayReleaseStatus(game: ReleaseInfo, now: number = Date.now()): string | null {
  if (!game.releaseDate) return 'Coming Soon';
  if (new Date(game.releaseDate).getTime() > now) return 'Coming Soon';
  // Release date has passed: a stale "Coming Soon" flag no longer applies.
  if (game.releaseStatus === 'Coming Soon') return 'Released';
  return game.releaseStatus ?? null;
}

export function isGameReleased(game: ReleaseInfo, now: number = Date.now()): boolean {
  const status = getDisplayReleaseStatus(game, now);
  return !(status && UNRELEASED_STATUSES.has(status));
}
