import { prisma } from "./prisma";

/** What a session token says about itself. */
export interface SessionClaims {
  id?: unknown;
  /** User.sessionVersion when the token was issued. Older tokens don't have it. */
  sv?: unknown;
  /** UserDevice.id of the sign-in. Older tokens don't have it. */
  did?: unknown;
}

const CACHE_MS = 15 * 1000;
const CACHE_LIMIT = 5000;
const SEEN_EVERY_MS = 60 * 60 * 1000;
const cache = new Map<string, { live: boolean; expires: number }>();

export function clearSessionCache() {
  cache.clear();
}

/**
 * False once the session has been ended: password reset, "sign out everywhere",
 * account deletion (all bump sessionVersion) or removal of that device.
 * Answers are reused for a few seconds, so ending a session takes that long to apply.
 */
export async function isSessionLive({ id, sv, did }: SessionClaims): Promise<boolean> {
  if (typeof id !== "string" || !id) return false;
  const version = typeof sv === "number" ? sv : 0;
  const deviceId = typeof did === "string" ? did : "";

  const key = `${id}:${version}:${deviceId}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.live;

  const live = await check(id, version, deviceId);
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(key, { live, expires: Date.now() + CACHE_MS });
  return live;
}

async function check(userId: string, version: number, deviceId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { sessionVersion: true } });
  if (!user || user.sessionVersion !== version) return false;
  if (!deviceId) return true;

  const device = await prisma.userDevice.findUnique({
    where: { id: deviceId },
    select: { userId: true, revokedAt: true, lastSeenAt: true },
  });
  if (!device || device.userId !== userId || device.revokedAt) return false;

  // Devices unseen for 30 days are pruned, so keep an active session's record fresh.
  if (Date.now() - device.lastSeenAt.getTime() > SEEN_EVERY_MS) {
    await prisma.userDevice
      .updateMany({ where: { id: deviceId }, data: { lastSeenAt: new Date() } })
      .catch(() => {});
  }
  return true;
}
