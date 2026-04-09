/**
 * Session types and package options for the bookings module.
 * Mirrors sisters-are-sassy-studio/lib/constants/packages.ts —
 * keep in sync when client confirms final names.
 */

export const SESSION_TYPES = [
  "Maternity",
  "Newborn",
  "Family",
  "Graduation",
  "Birthday",
  "Debut",
  "Portrait",
  "Christmas",
] as const;

export type SessionType = (typeof SESSION_TYPES)[number];

export const PACKAGES = [
  { id: "solo-mini", label: "Solo Mini Session" },
  { id: "solo-standard", label: "Solo Standard Session" },
  { id: "family-standard", label: "Family Standard Session" },
  { id: "family-premium", label: "Family Premium Session" },
  { id: "studio-full", label: "Full Studio Session" },
] as const;

export type PackageId = (typeof PACKAGES)[number]["id"];

/** Returns the display label for a packageId, or the raw id if not found. */
export function getPackageLabel(packageId: string): string {
  return PACKAGES.find((p) => p.id === packageId)?.label ?? packageId;
}
