import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createCalendarEvent } from "@/lib/google-calendar";
import type { BookingRecord } from "@/types";

/**
 * GET /api/bookings?year=YYYY&month=MM
 *
 * Returns all non-cancelled bookings for the given month.
 * Defaults to current month if params are omitted.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const now = new Date();
  const year = parseInt(searchParams.get("year") ?? String(now.getFullYear()), 10);
  const month = parseInt(searchParams.get("month") ?? String(now.getMonth() + 1), 10);

  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    return NextResponse.json({ message: "Invalid year or month" }, { status: 400 });
  }

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1); // exclusive upper bound

  const bookings = await db.booking.findMany({
    where: {
      status: { not: "CANCELLED" },
      preferredDate: { gte: start, lt: end },
    },
    orderBy: { preferredDate: "asc" },
  });

  const records: BookingRecord[] = bookings.map((b) => ({
    ...b,
    preferredDate: b.preferredDate.toISOString(),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
    source: b.source as BookingRecord["source"],
    status: b.status as BookingRecord["status"],
  }));

  return NextResponse.json(records);
}

/**
 * POST /api/bookings
 *
 * Creates a manual booking (Messenger / walk-in).
 * Sets source: "MANUAL" and generates a unique token.
 * Triggers Google Calendar sync on success.
 */
export async function POST(req: NextRequest) {
  let body: {
    firstName: string;
    lastName: string;
    sessionType: string;
    packageId: string;
    preferredDate: string;
    contactNumber: string;
    email?: string;
    notes?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const { firstName, lastName, sessionType, packageId, preferredDate, contactNumber, email, notes } =
    body;

  if (!firstName || !lastName || !sessionType || !packageId || !preferredDate || !contactNumber) {
    return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
  }

  const parsedDate = new Date(preferredDate);
  if (isNaN(parsedDate.getTime())) {
    return NextResponse.json({ message: "Invalid preferredDate" }, { status: 400 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsedDate < today) {
    return NextResponse.json({ message: "Preferred date must not be in the past" }, { status: 400 });
  }

  const booking = await db.booking.create({
    data: {
      // crypto.randomUUID() is available in Node 18+ (Next.js 14 minimum)
      token: crypto.randomUUID(),
      source: "MANUAL",
      status: "CONFIRMED",
      firstName,
      lastName,
      sessionType,
      packageId,
      preferredDate: parsedDate,
      contactNumber,
      email: email?.trim() || null,
      notes: notes?.trim() || null,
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

  // Google Calendar sync — fire-and-forget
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

  return NextResponse.json(record, { status: 201 });
}
