import BookingStatusBadge from "./BookingStatusBadge";
import type { BookingRecord } from "@/types";

interface BookingCardProps {
  booking: BookingRecord;
  onClick?: () => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BookingCard({ booking, onClick }: BookingCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-4 py-3 rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] bg-white dark:bg-[#1A1A1A] hover:border-[#F59E0B]/50 hover:bg-[#FEFDF8] dark:hover:bg-[#1E1A0E] transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#111111] dark:text-[#F5F5F5] truncate">
            {booking.firstName} {booking.lastName}
          </p>
          <p className="text-xs text-[#666666] dark:text-[#888888] mt-0.5">
            {booking.sessionType} · {formatDate(booking.preferredDate)}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>
    </button>
  );
}
