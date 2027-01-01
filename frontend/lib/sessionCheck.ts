/** Server-only: asks the backend whether a session has been ended. */
export async function isSessionLive(token: Record<string, unknown>): Promise<boolean> {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return true;
  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    const res = await fetch(`${backendUrl}/api/auth/session-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-secret': secret },
      body: JSON.stringify({ userId: token.id, sessionVersion: token.sv, deviceId: token.did }),
      cache: 'no-store',
    });
    const json = await res.json();
    // Only a clear "no" signs someone out. The backend still refuses ended sessions itself.
    return json?.data?.live !== false;
  } catch {
    return true;
  }
}
