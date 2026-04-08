/**
 * Computes the canonical R2 folder name / DB folderName from session form values.
 *
 * Format: `{LastName}_{FirstName}_{YYYY}_{MM}_{[tag1,tag2]}`
 * Example: `Reyes_Maria_2026_04_[graduation,portrait]`
 *
 * Rules enforced here (never allow free-text override):
 * - Names are Title-cased and stripped of non-alphanumeric characters.
 * - Month is zero-padded to 2 digits.
 * - Tags are sorted alphabetically, lowercased, and joined with commas inside brackets.
 * - If there are no tags, the bracket portion is omitted.
 */
export function buildFolderName(
  lastName: string,
  firstName: string,
  year: number,
  month: number,
  tags: string[]
): string {
  const safeLast = sanitizeName(lastName);
  const safeFirst = sanitizeName(firstName);
  const safeYear = String(year);
  const safeMonth = String(month).padStart(2, "0");

  const tagPart =
    tags.length > 0
      ? `_[${tags.map((t) => t.toLowerCase().trim()).sort().join(",")}]`
      : "";

  return `${safeLast}_${safeFirst}_${safeYear}_${safeMonth}${tagPart}`;
}

/** Strips characters that would be unsafe in an R2 key or file system path. */
function sanitizeName(name: string): string {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9]/g, "")
    .replace(/^./, (c) => c.toUpperCase());
}

/**
 * Builds the R2 key for an individual file within a session folder.
 * Format: `{folderName}/{filename}`
 */
export function buildR2Key(folderName: string, filename: string): string {
  return `${folderName}/${filename}`;
}

/** Returns a human-readable display string for month number (1–12). */
export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatMonthYear(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** Formats bytes into a human-readable string (KB, MB, GB). */
export function formatBytes(bytes: bigint | number | string): string {
  const n = typeof bytes === "bigint" ? Number(bytes) : Number(bytes);
  if (isNaN(n) || n < 0) return "0 B";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
