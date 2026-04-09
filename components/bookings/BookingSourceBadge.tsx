import { cn } from "@/lib/utils/cn";
import type { BookingSource } from "@/types";

interface BookingSourceBadgeProps {
  source: BookingSource;
}

const SOURCE_STYLES: Record<BookingSource, string> = {
  WEBSITE:
    "bg-teal-50 text-teal-600 border border-teal-100 dark:bg-teal-900/20 dark:text-teal-400 dark:border-teal-800/30",
  FACEBOOK:
    "bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30",
  MANUAL:
    "bg-[#F0F0F0] text-[#666666] border border-[#E5E5E5] dark:bg-[#2A2A2A] dark:text-[#888888] dark:border-[#3A3A3A]",
};

const SOURCE_LABELS: Record<BookingSource, string> = {
  WEBSITE: "Website",
  FACEBOOK: "Facebook",
  MANUAL: "Manual",
};

export default function BookingSourceBadge({ source }: BookingSourceBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        SOURCE_STYLES[source] ?? SOURCE_STYLES.MANUAL,
      )}
    >
      {SOURCE_LABELS[source] ?? source}
    </span>
  );
}
