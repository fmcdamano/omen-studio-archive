import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createCalendarEvent, updateCalendarEvent } from "@/lib/google-calendar";
import type { BookingRecord } from "@/types";

/**
 * POST /api/bookings/[id]/sync-google
 *
 * Pushes (or updates) the booking to Google Calendar.
 * Called internally after create/update; also exposed to the GoogleSyncStatus UI button.
 * A Google API failure returns { synced: false, error } — never a 5xx.
 */
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const booking = await db.booking.findUnique({ where: { id: params.id } });
  if (!booking) {
    return NextResponse.json({ message: "Booking not found" }, { status: 404 });
  }

  if (booking.status === "CANCELLED") {
    return NextResponse.json(
      { message: "Cannot sync a cancelled booking" },
      { status: 400 },
    );
  }

  const record: BookingRecord = {
    ...booking,
    preferredDate: booking.preferredDate.toISOString(),
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    source: booking.source as BookingRecord["source"],
    status: booking.status as BookingRecord["status"],
  };

  try {
    if (booking.googleCalendarEventId) {
      await updateCalendarEvent(booking.googleCalendarEventId, record);
      return NextResponse.json({ synced: true, eventId: booking.googleCalendarEventId });
    } else {
      const eventId = await createCalendarEvent(record);
      if (eventId) {
        await db.booking.update({
          where: { id: booking.id },
          data: { googleCalendarEventId: eventId },
        });
        return NextResponse.json({ synced: true, eventId });
      } else {
        return NextResponse.json({ synced: false, error: "Google Calendar returned no event ID" });
      }
    }
  } catch (err) {
    return NextResponse.json({ synced: false, error: String(err) });
  }
}
