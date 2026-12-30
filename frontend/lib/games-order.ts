/**
 * The Games page opens on "Latest releases": games already out, newest first. The cut-off is a calendar
 * day, not the current time, so the cached server list and the browser's search agree (and the backend's
 * list cache is not split on every request).
 */
export const releasedUpTo = () => new Date().toISOString().slice(0, 10);

/** Params that narrow the list. With any of them, unreleased games are included again. */
export const GAME_FILTER_KEYS = ['genres', 'platforms', 'gameModes', 'perspectives', 'themes', 'year', 'status', 'rating', 'tags', 'developer', 'collection'];
