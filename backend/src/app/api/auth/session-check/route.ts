import { NextResponse } from "next/server";
import { isSessionLive } from "@/lib/sessionCheck";
import { captureError } from "@/lib/sentry";
import { successResponse, errorResponse } from "@/types";

/**
 * POST /api/auth/session-check
 *
 * Server-to-server: the frontend asks whether a session it issued has been ended.
 */
export async function POST(request: Request) {
  try {
    const internalSecret = request.headers.get("x-internal-secret");
    if (!internalSecret || internalSecret !== process.env.INTERNAL_API_SECRET) {
      return NextResponse.json(errorResponse("Unauthorized"), { status: 401 });
    }

    const { userId, sessionVersion, deviceId } = await request.json();
    const live = await isSessionLive({ id: userId, sv: sessionVersion, did: deviceId });
    return NextResponse.json(successResponse({ live }));
  } catch (err) {
    captureError(err, { route: "POST /api/auth/session-check" });
    return NextResponse.json(errorResponse("Internal server error"), { status: 500 });
  }
}
