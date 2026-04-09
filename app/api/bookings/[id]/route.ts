import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { updateCalendarEvent, deleteCalendarEvent } from "@/lib/google-calendar";
import type { BookingRecord } from "@/types";

/**
 * GET /api/bookings/[id]
 * Returns a single booking's full detail, or 404 if not found.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const booking = await db.booking.findUnique({ where: { id: params.id } });

  if (!booking) {
    return NextResponse.json({ message: "Booking not found" }, { status: 404 });
  }

  const record: BookingRecord = {
    ...booking,
    preferredDate: booking.preferredDate.toISOString(),
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    source: booking.source as BookingRecord["source"],
    status: booking.status as BookingRecord["status"],
  };

  return NextResponse.json(record);
}

/**
 * PATCH /api/bookings/[id]
 *
 * Partial update. Accepted fields: preferredDate, packageId, notes, status.
 * Side effects:
 *   - status → "CANCELLED": deletes the Google Calendar event
 *   - preferredDate or packageId changes: updates the Google Calendar event
 * Google Calendar failures return { synced: false, error } and do NOT cause a 5xx.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const existing = await db.booking.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ message: "Booking not found" }, { status: 404 });
  }

  let body: Partial<{
    preferredDate: string;
    packageId: string;
    notes: string | null;
    status: string;
  }>;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  let parsedDate: Date | undefined;

  if (body.preferredDate !== undefined) {
    parsedDate = new Date(body.preferredDate);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json({ message: "Invalid preferredDate" }, { status: 400 });
    }
    updateData.preferredDate = parsedDate;
  }
  if (body.packageId !== undefined) updateData.packageId = body.packageId;
  if (body.notes !== undefined) updateData.notes = body.notes;
  if (body.status !== undefined) updateData.status = body.status;

  const updated = await db.booking.update({
    where: { id: params.id },
    data: updateData,
  });

  const record: BookingRecord = {
    ...updated,
    preferredDate: updated.preferredDate.toISOString(),
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
    source: updated.source as BookingRecord["source"],
    status: updated.status as BookingRecord["status"],
  };

  let syncError: string | undefined;

  if (body.status === "CANCELLED" && existing.googleCalendarEventId) {
    try {
      await deleteCalendarEvent(existing.googleCalendarEventId);
      await db.booking.update({
        where: { id: params.id },
        data: { googleCalendarEventId: null },
      });
    } catch (err) {
      syncError = String(err);
    }
  } else if (
    (body.preferredDate !== undefined || body.packageId !== undefined) &&
    existing.googleCalendarEventId
  ) {
    try {
      await updateCalendarEvent(existing.googleCalendarEventId, record);
    } catch (err) {
      syncError = String(err);
    }
  }

  return NextResponse.json({
    ...record,
    synced: !syncError,
    ...(syncError ? { error: syncError } : {}),
  });
}
