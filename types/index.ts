// ─────────────────────────────────────────────────────────────
// Database model shapes (mirrors Prisma models but serializable)
// ─────────────────────────────────────────────────────────────

export interface SessionRecord {
  id: string;
  lastName: string;
  firstName: string;
  year: number;
  month: number;
  folderName: string;
  tags: string; // comma-separated
  fileCount: number;
  /** BigInt serialized as string for JSON transport */
  storageBytes: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileRecord {
  id: string;
  sessionId: string;
  filename: string;
  /** BigInt serialized as string for JSON transport */
  sizeBytes: string;
  r2Key: string;
  uploadedAt: string;
}

// ─────────────────────────────────────────────────────────────
// Upload queue (Zustand store)
// ─────────────────────────────────────────────────────────────

export type UploadStatus = "queued" | "uploading" | "retrying" | "done" | "error";

export interface UploadJob {
  id: string;
  sessionId: string;
  filename: string;
  r2Key: string;
  contentType: string;
  file: File;
  progress: number; // 0–100
  status: UploadStatus;
  retryCount: number;
}

// ─────────────────────────────────────────────────────────────
// Upload form
// ─────────────────────────────────────────────────────────────

export interface UploadFormValues {
  lastName: string;
  firstName: string;
  year: number;
  month: number;
  tags: string[];
  files: File[];
}

// ─────────────────────────────────────────────────────────────
// API payloads
// ─────────────────────────────────────────────────────────────

export interface CreateSessionPayload {
  lastName: string;
  firstName: string;
  year: number;
  month: number;
  tags: string[];
  files: Array<{ filename: string; sizeBytes: number; r2Key: string }>;
}

export interface PresignedPutRequest {
  r2Key: string;
  contentType: string;
}

export interface PresignedPutResponse {
  url: string;
}

export interface PresignedGetResponse {
  filename: string;
  url: string;
}

export interface SearchResponse {
  sessions: SessionRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardStats {
  totalSessions: number;
  totalFiles: number;
  storageBytes: string;
}

// ─────────────────────────────────────────────────────────────
// Tag presets
// ─────────────────────────────────────────────────────────────

export const TAG_PRESETS = [
  "portrait",
  "family",
  "graduation",
  "newborn",
  "birthday",
  "christmas",
  "debut",
  "wedding",
] as const;

export type PresetTag = (typeof TAG_PRESETS)[number];

/** Maps certain event tags to amber accent color; others get neutral. */
export const TAG_ACCENT_MAP: Record<string, "amber" | "neutral"> = {
  graduation: "amber",
  debut: "amber",
};

export function getTagVariant(tag: string): "amber" | "neutral" {
  return TAG_ACCENT_MAP[tag] ?? "neutral";
}

// ─────────────────────────────────────────────────────────────
// RAW file MIME types accepted at upload
// ─────────────────────────────────────────────────────────────

export const ACCEPTED_RAW_EXTENSIONS = [
  ".cr2",
  ".cr3",
  ".nef",
  ".arw",
  ".dng",
  ".raf",
  ".rw2",
  ".jpeg",
  ".jpg",
];

export const ACCEPTED_MIME_TYPES: Record<string, string> = {
  ".cr2": "image/x-canon-cr2",
  ".cr3": "image/x-canon-cr3",
  ".nef": "image/x-nikon-nef",
  ".arw": "image/x-sony-arw",
  ".dng": "image/x-adobe-dng",
  ".raf": "image/x-fuji-raf",
  ".rw2": "image/x-panasonic-rw2",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
};

export function getMimeType(filename: string): string {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  return ACCEPTED_MIME_TYPES[ext] ?? "application/octet-stream";
}

// ─────────────────────────────────────────────────────────────
// Bookings module
// ─────────────────────────────────────────────────────────────

export type BookingStatus =
  | "CONFIRMED"
  | "PENDING"
  | "CANCELLED"
  | "RESCHEDULE_REQUESTED";

export type BookingSource = "WEBSITE" | "FACEBOOK" | "MANUAL";

export interface BookingRecord {
  id: string;
  token: string;
  source: BookingSource;
  status: BookingStatus;
  firstName: string;
  lastName: string;
  sessionType: string;
  packageId: string;
  /** ISO string — serialized from Prisma DateTime for JSON transport */
  preferredDate: string;
  contactNumber: string;
  email: string | null;
  notes: string | null;
  googleCalendarEventId: string | null;
  archivePayloadJson: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IngestPayload {
  token: string;
  source?: BookingSource;
  status?: BookingStatus;
  firstName: string;
  lastName: string;
  sessionType: string;
  packageId: string;
  preferredDate: string; // ISO string
  contactNumber: string;
  email?: string | null;
  notes?: string | null;
  archivePayloadJson?: string | null;
}
