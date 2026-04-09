"use client";

import { useState } from "react";
import { CalendarCheck, CalendarX, RefreshCw } from "lucide-react";
import type { BookingRecord } from "@/types";

interface GoogleSyncStatusProps {
  booking: BookingRecord;
  onSynced: (updated: BookingRecord) => void;
}

/**
 * Displays Google Calendar sync status for a booking.
 * Shows a "Sync now" button if the booking has not yet been synced or needs a retry.
 */
export default function GoogleSyncStatus({ booking, onSynced }: GoogleSyncStatusProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSynced = !!booking.googleCalendarEventId;

  async function handleSync() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${booking.id}/sync-google`, { method: "POST" });
      const data = await res.json();
      if (data.synced) {
        onSynced({ ...booking, googleCalendarEventId: data.eventId });
      } else {
        setError(data.error ?? "Sync failed");
      }
    } catch {
      setError("Network error — please try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2 text-xs">
      {isSynced ? (
        <>
          <CalendarCheck className="h-4 w-4 text-green-500 dark:text-green-400 flex-shrink-0" />
          <span className="text-green-600 dark:text-green-400">Synced to Google Calendar</span>
        </>
      ) : (
        <>
          <CalendarX className="h-4 w-4 text-[#666666] dark:text-[#888888] flex-shrink-0" />
          <span className="text-[#666666] dark:text-[#888888]">Not synced</span>
          <button
            type="button"
            onClick={handleSync}
            disabled={loading}
            aria-busy={loading}
            className="ml-1 flex items-center gap-1 text-[#F59E0B] hover:text-[#D97706] disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Syncing…" : "Sync now"}
          </button>
        </>
      )}
      {error && (
        <span className="text-red-400 ml-1" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
