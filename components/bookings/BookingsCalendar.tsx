"use client";

import { useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import BookingDetailDrawer from "./BookingDetailDrawer";
import EmptyState from "@/components/shared/EmptyState";
import type { BookingRecord } from "@/types";

interface BookingsCalendarProps {
  bookings: BookingRecord[];
  initialYear: number;
  initialMonth: number;
}

const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Converts getDay() (0=Sun) to Monday-first index (0=Mon, 6=Sun). */
function mondayFirst(jsDay: number): number {
  return (jsDay + 6) % 7;
}

/** Groups bookings by YYYY-MM-DD local date key. */
function groupByDate(bookings: BookingRecord[]): Record<string, BookingRecord[]> {
  const map: Record<string, BookingRecord[]> = {};
  for (const b of bookings) {
    const key = b.preferredDate.split("T")[0];
    if (!map[key]) map[key] = [];
    map[key].push(b);
  }
  return map;
}

/** Returns a YYYY-MM-DD key for a given year/month/day. */
function dayKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function BookingsCalendar({
  bookings: initialBookings,
  initialYear,
  initialMonth,
}: BookingsCalendarProps) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [loading, setLoading] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [dayBookings, setDayBookings] = useState<BookingRecord[]>([]);

  const fetchBookings = useCallback(async (y: number, m: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings?year=${y}&month=${m}`);
      if (res.ok) {
        const data: BookingRecord[] = await res.json();
        setBookings(data);
      } else {
        toast.error("Could not load bookings for this month.");
      }
    } catch {
      toast.error("Could not load bookings — check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  function goToPrevMonth() {
    const newMonth = month === 1 ? 12 : month - 1;
    const newYear = month === 1 ? year - 1 : year;
    setYear(newYear);
    setMonth(newMonth);
    fetchBookings(newYear, newMonth);
  }

  function goToNextMonth() {
    const newMonth = month === 12 ? 1 : month + 1;
    const newYear = month === 12 ? year + 1 : year;
    setYear(newYear);
    setMonth(newMonth);
    fetchBookings(newYear, newMonth);
  }

  function handleDayClick(dayBs: BookingRecord[]) {
    if (dayBs.length === 0) return;
    setDayBookings(dayBs);
    if (dayBs.length === 1) {
      setSelectedBooking(dayBs[0]);
    } else {
      setSelectedBooking(null);
    }
    setDrawerOpen(true);
  }

  function handleBookingSelect(booking: BookingRecord | null) {
    setSelectedBooking(booking);
  }

  function handleUpdated(updated: BookingRecord) {
    setBookings((prev) =>
      prev.map((b) => (b.id === updated.id ? updated : b)).filter((b) => b.status !== "CANCELLED"),
    );
    setSelectedBooking((prev) => (prev?.id === updated.id ? updated : prev));
    setDayBookings((prev) =>
      prev.map((b) => (b.id === updated.id ? updated : b)).filter((b) => b.status !== "CANCELLED"),
    );
  }

  // Build calendar grid
  const firstDay = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const startOffset = mondayFirst(firstDay.getDay()); // blank cells before day 1
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const grouped = groupByDate(bookings);
  const today = new Date().toISOString().split("T")[0];

  const nonCancelledBookings = bookings.filter((b) => b.status !== "CANCELLED");

  return (
    <div className="space-y-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={goToPrevMonth}
          aria-label="Previous month"
          className="p-2 rounded-[8px] text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] hover:bg-[#F0F0F0] dark:hover:bg-[#2A2A2A] transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-[#111111] dark:text-[#F5F5F5]">
            {MONTH_NAMES[month - 1]} {year}
          </h2>
          {loading && (
            <span className="text-xs text-[#AAAAAA] dark:text-[#555555]">Loading…</span>
          )}
        </div>

        <button
          onClick={goToNextMonth}
          aria-label="Next month"
          className="p-2 rounded-[8px] text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] hover:bg-[#F0F0F0] dark:hover:bg-[#2A2A2A] transition-colors"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Empty state */}
      {!loading && nonCancelledBookings.length === 0 ? (
        <EmptyState
          message={`No bookings in ${MONTH_NAMES[month - 1]} ${year}.`}
          action={{ label: "Add a booking", href: "/bookings/new" }}
        />
      ) : (
        /* Calendar grid */
        <div className="border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] overflow-hidden">
          {/* Weekday header row */}
          <div className="grid grid-cols-7 bg-[#F9F9F9] dark:bg-[#0F0F0F] border-b border-[#E5E5E5] dark:border-[#2A2A2A]">
            {WEEKDAY_HEADERS.map((d) => (
              <div
                key={d}
                className="py-2 text-center text-xs font-medium text-[#666666] dark:text-[#888888]"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {Array.from({ length: totalCells }).map((_, i) => {
              const dayNum = i - startOffset + 1;
              const isValidDay = dayNum >= 1 && dayNum <= daysInMonth;
              const key = isValidDay ? dayKey(year, month, dayNum) : null;
              const dayBs = key ? (grouped[key] ?? []) : [];
              const isToday = key === today;
              const hasBookings = dayBs.length > 0;

              const dotCount = Math.min(dayBs.length, 3);
              const overflow = dayBs.length - 3;

              return (
                <div
                  key={i}
                  role={hasBookings ? "button" : undefined}
                  tabIndex={hasBookings ? 0 : undefined}
                  aria-label={
                    hasBookings
                      ? `${dayNum} ${MONTH_NAMES[month - 1]}, ${dayBs.length} booking${dayBs.length !== 1 ? "s" : ""}`
                      : undefined
                  }
                  onClick={() => hasBookings && handleDayClick(dayBs)}
                  onKeyDown={(e) => {
                    if (hasBookings && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      handleDayClick(dayBs);
                    }
                  }}
                  className={cn(
                    "min-h-[80px] p-2 border-b border-r border-[#E5E5E5] dark:border-[#2A2A2A] last:border-r-0 relative transition-colors",
                    !isValidDay && "bg-[#F9F9F9] dark:bg-[#0A0A0A]",
                    isValidDay && hasBookings && "cursor-pointer hover:bg-[#FFFBEB] dark:hover:bg-[#1E1A0E]",
                    isValidDay && !hasBookings && "bg-white dark:bg-[#111111]",
                  )}
                >
                  {isValidDay && (
                    <>
                      {/* Date number */}
                      <span
                        className={cn(
                          "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                          isToday
                            ? "bg-[#F59E0B] text-[#0F0F0F] font-bold"
                            : "text-[#111111] dark:text-[#F5F5F5]",
                        )}
                      >
                        {dayNum}
                      </span>

                      {/* Booking dots */}
                      {hasBookings && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                          {Array.from({ length: dotCount }).map((_, di) => (
                            <span
                              key={di}
                              className="h-2 w-2 rounded-full bg-[#F59E0B] flex-shrink-0"
                              aria-hidden="true"
                            />
                          ))}
                          {overflow > 0 && (
                            <span className="text-[10px] text-[#F59E0B] font-medium leading-none">
                              +{overflow}
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Booking detail drawer */}
      <BookingDetailDrawer
        booking={selectedBooking}
        dayBookings={dayBookings}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedBooking(null);
          setDayBookings([]);
        }}
        onBookingSelect={handleBookingSelect}
        onUpdated={handleUpdated}
      />
    </div>
  );
}
