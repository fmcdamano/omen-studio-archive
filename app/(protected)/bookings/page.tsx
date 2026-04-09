import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import BookingsCalendar from "@/components/bookings/BookingsCalendar";
import type { BookingRecord } from "@/types";

/**
 * /bookings — Server Component.
 * Fetches current month bookings from DB, passes them to the client calendar.
 */
export const metadata = {
  title: "Bookings — Omen Studio Archive",
};

export default async function BookingsPage() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const rawBookings = await db.booking.findMany({
    where: {
      status: { not: "CANCELLED" },
      preferredDate: { gte: start, lt: end },
    },
    orderBy: { preferredDate: "asc" },
  });

  const bookings: BookingRecord[] = rawBookings.map((b) => ({
    ...b,
    preferredDate: b.preferredDate.toISOString(),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
    source: b.source as BookingRecord["source"],
    status: b.status as BookingRecord["status"],
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111111] dark:text-[#F5F5F5]">Bookings</h1>
          <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
            All sessions, in one place.
          </p>
        </div>
        <Link
          href="/bookings/new"
          className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#F59E0B] hover:bg-[#D97706] text-[#0F0F0F] text-sm font-semibold transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Booking
        </Link>
      </div>

      <BookingsCalendar
        bookings={bookings}
        initialYear={year}
        initialMonth={month}
      />
    </div>
  );
}
