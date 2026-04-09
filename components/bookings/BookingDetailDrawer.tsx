"use client";

import { useEffect, useRef, useState } from "react";
import { X, Edit2, Check, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import BookingStatusBadge from "./BookingStatusBadge";
import BookingSourceBadge from "./BookingSourceBadge";
import GoogleSyncStatus from "./GoogleSyncStatus";
import DayBookingList from "./DayBookingList";
import ConfirmModal from "@/components/shared/ConfirmModal";
import { SESSION_TYPES, PACKAGES, getPackageLabel } from "@/lib/constants/booking-options";
import type { BookingRecord } from "@/types";

interface BookingDetailDrawerProps {
  /** The booking to show in full detail. If null and dayBookings is provided, shows day list. */
  booking: BookingRecord | null;
  /** Multiple bookings on the same day — shown as a list when booking is null. */
  dayBookings: BookingRecord[];
  open: boolean;
  onClose: () => void;
  /** Pass a booking to show detail, or `null` to return to the day list when multiple exist. */
  onBookingSelect: (booking: BookingRecord | null) => void;
  onUpdated: (booking: BookingRecord) => void;
}

const FOCUSABLE_SELECTORS =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

const FIELD_BASE =
  "w-full px-3 py-2 rounded-[8px] border text-sm bg-white dark:bg-[#0F0F0F] text-[#111111] dark:text-[#F5F5F5] transition-colors focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40 border-[#D4D4D4] dark:border-[#2A2A2A]";

export default function BookingDetailDrawer({
  booking,
  dayBookings,
  open,
  onClose,
  onBookingSelect,
  onUpdated,
}: BookingDetailDrawerProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);

  // Edit state mirrors the booking fields
  const [editDate, setEditDate] = useState("");
  const [editPackage, setEditPackage] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cancelConfirmRef = useRef(cancelConfirm);
  cancelConfirmRef.current = cancelConfirm;

  // Reset editing state whenever the visible booking changes
  useEffect(() => {
    if (booking) {
      setEditDate(booking.preferredDate.split("T")[0]);
      setEditPackage(booking.packageId);
      setEditNotes(booking.notes ?? "");
    }
    setEditing(false);
  }, [booking]);

  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      const t = requestAnimationFrame(() => closeButtonRef.current?.focus());
      return () => cancelAnimationFrame(t);
    }
    restoreFocusRef.current?.focus?.();
    restoreFocusRef.current = null;
  }, [open]);

  // Focus trap + Escape (ConfirmModal owns Escape while its nested dialog is open)
  useEffect(() => {
    if (!open) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (cancelConfirmRef.current) return;
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const dialog = drawerRef.current;
        if (!dialog) return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS),
        ).filter((el) => !el.closest("[hidden]"));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  async function handleSaveEdit() {
    if (!booking) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferredDate: editDate,
          packageId: editPackage,
          notes: editNotes || null,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to save changes.");
        return;
      }
      const updated: BookingRecord = await res.json();
      onUpdated(updated);
      setEditing(false);
      toast.success("Booking updated.");
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!booking) return;
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (!res.ok) {
        toast.error("Failed to mark as cancelled.");
        return;
      }
      const updated: BookingRecord = await res.json();
      onUpdated(updated);
      onClose();
      toast.success("Booking marked as cancelled.");
    } catch {
      toast.error("Network error — please try again.");
    }
  }

  const showDayList = !booking && dayBookings.length > 0;
  const title = booking
    ? `${booking.firstName} ${booking.lastName}`
    : `${dayBookings.length} booking${dayBookings.length !== 1 ? "s" : ""}`;

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-label={title}
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-full sm:w-[480px] bg-white dark:bg-[#1A1A1A] border-l border-[#E5E5E5] dark:border-[#2A2A2A] flex flex-col shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full pointer-events-none",
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E5E5E5] dark:border-[#2A2A2A] flex-shrink-0">
          {/* Back button — shown when navigated from day list to single booking */}
          {booking && dayBookings.length > 1 && (
            <button
              type="button"
              onClick={() => onBookingSelect(null)}
              aria-label="Back to day list"
              className="text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-[#111111] dark:text-[#F5F5F5] truncate">
              {title}
            </h2>
            {booking && (
              <div className="flex items-center gap-2 mt-1">
                <BookingStatusBadge status={booking.status} />
                <BookingSourceBadge source={booking.source} />
              </div>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] transition-colors flex-shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Day list view */}
          {showDayList && (
            <DayBookingList bookings={dayBookings} onSelect={onBookingSelect} />
          )}

          {/* Single booking detail */}
          {booking && !editing && (
            <>
              <dl className="space-y-3">
                <DetailRow label="Session Type" value={booking.sessionType} />
                <DetailRow label="Package" value={getPackageLabel(booking.packageId)} />
                <DetailRow label="Date" value={formatDate(booking.preferredDate)} />
                <DetailRow label="Contact" value={booking.contactNumber} />
                {booking.email && <DetailRow label="Email" value={booking.email} />}
                {booking.notes && (
                  <DetailRow label="Notes" value={booking.notes} multiline />
                )}
                <DetailRow label="Token" value={booking.token} mono />
              </dl>

              {/* Google sync status */}
              <div className="pt-1">
                <GoogleSyncStatus
                  booking={booking}
                  onSynced={onUpdated}
                />
              </div>
            </>
          )}

          {/* Inline edit form */}
          {booking && editing && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-edit-date"
                  className="block text-xs font-medium text-[#666666] dark:text-[#888888] uppercase tracking-wider"
                >
                  Preferred Date
                </label>
                <input
                  id="booking-edit-date"
                  type="date"
                  min={todayISO()}
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className={FIELD_BASE}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-edit-package"
                  className="block text-xs font-medium text-[#666666] dark:text-[#888888] uppercase tracking-wider"
                >
                  Package
                </label>
                <select
                  id="booking-edit-package"
                  value={editPackage}
                  onChange={(e) => setEditPackage(e.target.value)}
                  className={FIELD_BASE}
                >
                  {PACKAGES.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-edit-notes"
                  className="block text-xs font-medium text-[#666666] dark:text-[#888888] uppercase tracking-wider"
                >
                  Notes
                </label>
                <textarea
                  id="booking-edit-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className={`${FIELD_BASE} resize-none`}
                  placeholder="Optional notes…"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {booking && (
          <div className="flex-shrink-0 px-5 py-4 border-t border-[#E5E5E5] dark:border-[#2A2A2A] space-y-2">
            {!editing ? (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  disabled={booking.status === "CANCELLED"}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-sm text-[#111111] dark:text-[#F5F5F5] hover:bg-[#F0F0F0] dark:hover:bg-[#2A2A2A] disabled:opacity-40 transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit
                </button>
                {booking.status !== "CANCELLED" && (
                  <button
                    type="button"
                    onClick={() => setCancelConfirm(true)}
                    className="w-full py-2.5 rounded-[8px] text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-800/40 transition-colors"
                  >
                    Mark as Cancelled
                  </button>
                )}
              </>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-sm text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] bg-[#F59E0B] hover:bg-[#D97706] text-[#0F0F0F] text-sm font-semibold disabled:opacity-50 transition-colors"
                >
                  <Check className="h-4 w-4" />
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Soft-cancel confirm modal */}
      {cancelConfirm && (
        <ConfirmModal
          title="Mark as Cancelled"
          description="This booking will be marked as cancelled and removed from the calendar. The record will be retained."
          confirmLabel="Mark as Cancelled"
          destructive
          onConfirm={() => {
            setCancelConfirm(false);
            handleCancel();
          }}
          onCancel={() => setCancelConfirm(false)}
        />
      )}
    </>
  );
}

interface DetailRowProps {
  label: string;
  value: string;
  multiline?: boolean;
  mono?: boolean;
}

function DetailRow({ label, value, multiline, mono }: DetailRowProps) {
  return (
    <div className="flex gap-4">
      <dt className="text-xs font-medium text-[#666666] dark:text-[#888888] uppercase tracking-wider w-24 flex-shrink-0 pt-0.5">
        {label}
      </dt>
      <dd
        className={cn(
          "text-sm text-[#111111] dark:text-[#F5F5F5] flex-1 min-w-0 break-words",
          multiline && "whitespace-pre-wrap",
          mono && "font-mono text-xs text-[#666666] dark:text-[#888888] break-all",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
