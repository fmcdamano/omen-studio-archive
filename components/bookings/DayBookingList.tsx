import BookingCard from "./BookingCard";
import type { BookingRecord } from "@/types";

interface DayBookingListProps {
  bookings: BookingRecord[];
  onSelect: (booking: BookingRecord) => void;
}

function formatDayHeading(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Shown inside BookingDetailDrawer when multiple bookings fall on the same day.
 * Lists compact BookingCards; clicking one opens the full detail view.
 */
export default function DayBookingList({ bookings, onSelect }: DayBookingListProps) {
  const heading = bookings[0] ? formatDayHeading(bookings[0].preferredDate) : "";

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-[#666666] dark:text-[#888888] uppercase tracking-wider">
          {heading}
        </p>
        <p className="text-sm text-[#111111] dark:text-[#F5F5F5] mt-0.5">
          {bookings.length} booking{bookings.length !== 1 ? "s" : ""} this day
        </p>
      </div>

      <div className="space-y-2">
        {bookings.map((b) => (
          <BookingCard key={b.id} booking={b} onClick={() => onSelect(b)} />
        ))}
      </div>
    </div>
  );
}
