/** Where to send people after they sign in or out. */

/**
 * The page to return to after sign-in. Only paths on this site are accepted, so a crafted
 * link can't send someone to another website. Anything else falls back to the homepage.
 */
export function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith('/')) return '/';
  // "//host" and "/\host" are treated by browsers as another site; tabs/newlines get stripped.
  if (/^\/[/\\]/.test(value) || /[\t\r\n]/.test(value)) return '/';
  // Returning to a sign-in page would be a loop.
  if (value.startsWith('/auth')) return '/';
  return value;
}

/** Login link that brings the visitor back to `path`. */
export function loginHref(path: string): string {
  return `/auth/login?callbackUrl=${encodeURIComponent(path)}`;
}

/** Stay on the current page after sign-out, unless it needs an account. */
export function pathAfterSignOut(): string {
  const { pathname, search } = window.location;
  return /^\/(settings|admin)(\/|$)/.test(pathname) ? '/' : pathname + search;
}
