import { cn } from "@/lib/utils/cn";
import type { BookingStatus } from "@/types";

interface BookingStatusBadgeProps {
  status: BookingStatus;
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  CONFIRMED:
    "bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/40",
  PENDING:
    "bg-[#F59E0B]/15 text-[#D97706] border border-[#F59E0B]/30 dark:text-[#F59E0B]",
  CANCELLED:
    "bg-red-50 text-red-400 border border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/30",
  RESCHEDULE_REQUESTED:
    "bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  CONFIRMED: "Confirmed",
  PENDING: "Pending",
  CANCELLED: "Cancelled",
  RESCHEDULE_REQUESTED: "Reschedule Requested",
};

export default function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        STATUS_STYLES[status] ?? STATUS_STYLES.PENDING,
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
