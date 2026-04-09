"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SESSION_TYPES, PACKAGES } from "@/lib/constants/booking-options";

interface FormValues {
  firstName: string;
  lastName: string;
  sessionType: string;
  packageId: string;
  preferredDate: string;
  contactNumber: string;
  email: string;
  notes: string;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  sessionType?: string;
  packageId?: string;
  preferredDate?: string;
  contactNumber?: string;
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";
  if (!values.sessionType) errors.sessionType = "Session type is required.";
  if (!values.packageId) errors.packageId = "Package is required.";
  if (!values.preferredDate) {
    errors.preferredDate = "Preferred date is required.";
  } else if (values.preferredDate < todayISO()) {
    errors.preferredDate = "Date must not be in the past.";
  }
  if (!values.contactNumber.trim()) errors.contactNumber = "Contact number is required.";
  return errors;
}

const FIELD_BASE =
  "w-full px-3 py-2 rounded-[8px] border text-sm bg-white dark:bg-[#1A1A1A] text-[#111111] dark:text-[#F5F5F5] placeholder-[#AAAAAA] dark:placeholder-[#555555] transition-colors focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40";

const FIELD_NORMAL =
  "border-[#D4D4D4] dark:border-[#2A2A2A] hover:border-[#BBBBBB] dark:hover:border-[#3A3A3A]";

const FIELD_ERROR = "border-red-400 dark:border-red-500 focus:ring-red-400/40";

export default function ManualBookingForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>({
    firstName: "",
    lastName: "",
    sessionType: "",
    packageId: "",
    preferredDate: "",
    contactNumber: "",
    email: "",
    notes: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function set(field: keyof FormValues, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((e) => ({ ...e, [field]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          sessionType: values.sessionType,
          packageId: values.packageId,
          preferredDate: values.preferredDate,
          contactNumber: values.contactNumber.trim(),
          email: values.email.trim() || undefined,
          notes: values.notes.trim() || undefined,
        }),
      });

      if (!res.ok) {
        let message = "Failed to create booking.";
        try {
          const data = (await res.json()) as { message?: string };
          message = data.message ?? message;
        } catch {
          /* non-JSON error body */
        }
        toast.error(message);
        return;
      }

      toast.success("Booking added successfully.");
      router.push("/bookings");
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="firstName" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
            First Name <span className="text-red-400">*</span>
          </label>
          <input
            id="firstName"
            type="text"
            value={values.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? "firstName-error" : undefined}
            className={`${FIELD_BASE} ${errors.firstName ? FIELD_ERROR : FIELD_NORMAL}`}
            placeholder="Ana"
          />
          {errors.firstName && (
            <p id="firstName-error" className="text-xs text-red-400">{errors.firstName}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="lastName" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
            Last Name <span className="text-red-400">*</span>
          </label>
          <input
            id="lastName"
            type="text"
            value={values.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            aria-invalid={!!errors.lastName}
            aria-describedby={errors.lastName ? "lastName-error" : undefined}
            className={`${FIELD_BASE} ${errors.lastName ? FIELD_ERROR : FIELD_NORMAL}`}
            placeholder="Santos"
          />
          {errors.lastName && (
            <p id="lastName-error" className="text-xs text-red-400">{errors.lastName}</p>
          )}
        </div>
      </div>

      {/* Session type */}
      <div className="space-y-1.5">
        <label htmlFor="sessionType" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
          Session Type <span className="text-red-400">*</span>
        </label>
        <select
          id="sessionType"
          value={values.sessionType}
          onChange={(e) => set("sessionType", e.target.value)}
          aria-invalid={!!errors.sessionType}
          aria-describedby={errors.sessionType ? "sessionType-error" : undefined}
          className={`${FIELD_BASE} ${errors.sessionType ? FIELD_ERROR : FIELD_NORMAL}`}
        >
          <option value="">Select session type…</option>
          {SESSION_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {errors.sessionType && (
          <p id="sessionType-error" className="text-xs text-red-400">{errors.sessionType}</p>
        )}
      </div>

      {/* Package */}
      <div className="space-y-1.5">
        <label htmlFor="packageId" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
          Package <span className="text-red-400">*</span>
        </label>
        <select
          id="packageId"
          value={values.packageId}
          onChange={(e) => set("packageId", e.target.value)}
          aria-invalid={!!errors.packageId}
          aria-describedby={errors.packageId ? "packageId-error" : undefined}
          className={`${FIELD_BASE} ${errors.packageId ? FIELD_ERROR : FIELD_NORMAL}`}
        >
          <option value="">Select package…</option>
          {PACKAGES.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
        {errors.packageId && (
          <p id="packageId-error" className="text-xs text-red-400">{errors.packageId}</p>
        )}
      </div>

      {/* Preferred date */}
      <div className="space-y-1.5">
        <label htmlFor="preferredDate" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
          Preferred Date <span className="text-red-400">*</span>
        </label>
        <input
          id="preferredDate"
          type="date"
          min={todayISO()}
          value={values.preferredDate}
          onChange={(e) => set("preferredDate", e.target.value)}
          aria-invalid={!!errors.preferredDate}
          aria-describedby={errors.preferredDate ? "preferredDate-error" : undefined}
          className={`${FIELD_BASE} ${errors.preferredDate ? FIELD_ERROR : FIELD_NORMAL}`}
        />
        {errors.preferredDate && (
          <p id="preferredDate-error" className="text-xs text-red-400">{errors.preferredDate}</p>
        )}
      </div>

      {/* Contact number */}
      <div className="space-y-1.5">
        <label htmlFor="contactNumber" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
          Contact Number <span className="text-red-400">*</span>
        </label>
        <input
          id="contactNumber"
          type="tel"
          value={values.contactNumber}
          onChange={(e) => set("contactNumber", e.target.value)}
          aria-invalid={!!errors.contactNumber}
          aria-describedby={errors.contactNumber ? "contactNumber-error" : undefined}
          className={`${FIELD_BASE} ${errors.contactNumber ? FIELD_ERROR : FIELD_NORMAL}`}
          placeholder="+63 912 345 6789"
        />
        {errors.contactNumber && (
          <p id="contactNumber-error" className="text-xs text-red-400">{errors.contactNumber}</p>
        )}
      </div>

      {/* Email (optional) */}
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
          Email <span className="text-[#AAAAAA] text-xs font-normal">(optional)</span>
        </label>
        <input
          id="email"
          type="email"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          className={`${FIELD_BASE} ${FIELD_NORMAL}`}
          placeholder="ana@example.com"
        />
      </div>

      {/* Notes (optional) */}
      <div className="space-y-1.5">
        <label htmlFor="notes" className="block text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">
          Notes <span className="text-[#AAAAAA] text-xs font-normal">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={3}
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          className={`${FIELD_BASE} ${FIELD_NORMAL} resize-none`}
          placeholder="Any special requests or additional context…"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-[8px] bg-[#F59E0B] hover:bg-[#D97706] text-[#0F0F0F] text-sm font-semibold disabled:opacity-50 transition-colors"
      >
        {submitting ? "Adding booking…" : "Add Booking"}
      </button>
    </form>
  );
}
