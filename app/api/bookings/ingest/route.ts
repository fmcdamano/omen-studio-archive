import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createCalendarEvent, updateCalendarEvent } from "@/lib/google-calendar";
import type { IngestPayload, BookingRecord } from "@/types";

/**
 * POST /api/bookings/ingest
 *
 * Server-to-server endpoint called by the website's emitToArchive() hook.
 * Idempotent — upserts by `token`. Triggers Google Calendar sync after upsert.
 * Authentication: X-Ingest-Secret header (shared secret, not session auth).
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-ingest-secret");
  if (!secret || secret !== process.env.WEBSITE_INGEST_SECRET) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: IngestPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const {
    token,
    source,
    status,
    firstName,
    lastName,
    sessionType,
    packageId,
    preferredDate,
    contactNumber,
    email,
    notes,
    archivePayloadJson,
  } = body;

  if (
    !token ||
    !firstName ||
    !lastName ||
    !sessionType ||
    !packageId ||
    !preferredDate ||
    !contactNumber
  ) {
    return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
  }

  const parsedDate = new Date(preferredDate);
  if (isNaN(parsedDate.getTime())) {
    return NextResponse.json({ message: "Invalid preferredDate" }, { status: 400 });
  }

  const booking = await db.booking.upsert({
    where: { token },
    create: {
      token,
      source: source ?? "WEBSITE",
      status: status ?? "CONFIRMED",
      firstName,
      lastName,
      sessionType,
      packageId,
      preferredDate: parsedDate,
      contactNumber,
      email: email ?? null,
      notes: notes ?? null,
      archivePayloadJson: archivePayloadJson ?? null,
    },
    update: {
      status: status ?? "CONFIRMED",
      firstName,
      lastName,
      sessionType,
      packageId,
      preferredDate: parsedDate,
      contactNumber,
      email: email ?? null,
      notes: notes ?? null,
      archivePayloadJson: archivePayloadJson ?? null,
    },
  });

  const record: BookingRecord = {
    ...booking,
    preferredDate: booking.preferredDate.toISOString(),
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    source: booking.source as BookingRecord["source"],
    status: booking.status as BookingRecord["status"],
  };

  // Google Calendar sync — fire-and-forget, never blocks the response
  if (booking.googleCalendarEventId) {
    updateCalendarEvent(booking.googleCalendarEventId, record).catch(() => {});
  } else {
    createCalendarEvent(record)
      .then(async (eventId) => {
        if (eventId) {
          await db.booking.update({
            where: { id: booking.id },
            data: { googleCalendarEventId: eventId },
          });
        }
      })
      .catch(() => {});
  }

  return NextResponse.json({ id: booking.id, token: booking.token }, { status: 200 });
}
