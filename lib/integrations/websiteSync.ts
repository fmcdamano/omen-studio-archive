import { getPresignedGetUrl } from "@/lib/r2";
import {
  DEFAULT_SLOT_MANIFEST,
  signPayload,
  type SlotManifest,
  type WebsiteIngestPayload,
} from "@/lib/integrations/slotProtocol";

function getWebsiteBaseUrl() {
  return process.env.WEBSITE_BASE_URL?.trim();
}

function getSharedSecret() {
  return process.env.WEBSITE_SYNC_SECRET?.trim();
}

export async function fetchWebsiteSlotManifest(): Promise<SlotManifest> {
  const websiteBaseUrl = getWebsiteBaseUrl();
  const secret = getSharedSecret();

  if (!websiteBaseUrl || !secret) return DEFAULT_SLOT_MANIFEST;

  const res = await fetch(`${websiteBaseUrl}/api/slot-manifest`, {
    headers: { "x-slot-secret": secret },
    cache: "no-store",
  }).catch(() => null);

  if (!res?.ok) return DEFAULT_SLOT_MANIFEST;

  const data = (await res.json()) as SlotManifest;
  if (!data?.slots?.length) return DEFAULT_SLOT_MANIFEST;
  return data;
}

export async function emitAssignmentToWebsite(input: {
  assignmentId: string;
  slotId: string;
  tierLabel: string;
  version: number;
  fileId: string;
  processedR2Key: string;
  checksum?: string | null;
}): Promise<void> {
  const websiteBaseUrl = getWebsiteBaseUrl();
  const secret = getSharedSecret();
  if (!websiteBaseUrl || !secret) return;

  const artifactUrl = await getPresignedGetUrl(input.processedR2Key, 900);
  const body: WebsiteIngestPayload = {
    protocolVersion: "v1",
    assignmentId: input.assignmentId,
    slotId: input.slotId,
    tierLabel: input.tierLabel,
    version: input.version,
    fileId: input.fileId,
    artifactUrl,
    checksum: input.checksum ?? null,
    changedAt: new Date().toISOString(),
  };

  const raw = JSON.stringify(body);
  const signature = signPayload(raw, secret);

  await fetch(`${websiteBaseUrl}/api/integrations/archive/ingest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-omen-signature": signature,
      "x-omen-assignment-id": input.assignmentId,
    },
    body: raw,
  }).catch(() => {
    // Non-blocking by design: assignment is persisted even when website is offline.
  });
}
