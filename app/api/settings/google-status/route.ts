import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * GET /api/settings/google-status — connection status for Settings UI.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const row = await db.googleCalendarConfig.findFirst();
  if (!row) {
    return NextResponse.json({ connected: false });
  }

  return NextResponse.json({
    connected: true,
    calendarId: row.calendarId,
    connectedAt: row.connectedAt.toISOString(),
  });
}
