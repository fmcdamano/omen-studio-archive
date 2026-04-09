import { NextRequest, NextResponse } from "next/server";

const FEATURE_ENABLED = process.env.FACEBOOK_BOOKING_WEBHOOK_ENABLED === "true";

const SERVICE_UNAVAILABLE = NextResponse.json(
  { message: "Facebook booking integration is not yet enabled." },
  { status: 503 },
);

/**
 * GET /api/webhooks/facebook-booking
 *
 * Phase 2 stub — Facebook webhook verification challenge.
 * Returns 503 until FACEBOOK_BOOKING_WEBHOOK_ENABLED=true.
 */
export async function GET(req: NextRequest) {
  if (!FEATURE_ENABLED) return SERVICE_UNAVAILABLE;

  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.FACEBOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ message: "Verification failed" }, { status: 403 });
}

/**
 * POST /api/webhooks/facebook-booking
 *
 * Phase 2 stub — receives Facebook booking webhook events.
 * Returns 503 until FACEBOOK_BOOKING_WEBHOOK_ENABLED=true.
 *
 * TODO [Phase 2]: Parse Facebook booking payload, map to IngestPayload,
 * upsert via db.booking, trigger Google Calendar sync.
 */
export async function POST(_req: NextRequest) {
  if (!FEATURE_ENABLED) return SERVICE_UNAVAILABLE;

  // TODO [Phase 2]: Implement Facebook booking payload handling
  return NextResponse.json({ message: "Received" }, { status: 200 });
}
