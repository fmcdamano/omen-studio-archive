import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { emitAssignmentToWebsite, fetchWebsiteSlotManifest } from "@/lib/integrations/websiteSync";

interface Params {
  params: { id: string };
}

function serializeAssignment(item: {
  id: string;
  slotId: string;
  tierLabel: string;
  fileId: string;
  sourceR2Key: string;
  processedR2Key: string;
  status: string;
  version: number;
  checksum: string | null;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  file?: {
    id: string;
    sessionId: string;
    filename: string;
    sizeBytes: bigint;
    r2Key: string;
    uploadedAt: Date;
  } | null;
}) {
  return {
    ...item,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    lastSyncedAt: item.lastSyncedAt?.toISOString() ?? null,
    file: item.file
      ? {
          ...item.file,
          sizeBytes: String(item.file.sizeBytes),
          uploadedAt: item.file.uploadedAt.toISOString(),
        }
      : null,
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [manifest, assignments] = await Promise.all([
    fetchWebsiteSlotManifest(),
    db.portfolioSlotAssignment.findMany({
      where: { file: { sessionId: params.id } },
      include: { file: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    manifest,
    assignments: assignments.map(serializeAssignment),
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const fileId = body?.fileId as string | undefined;
  const slotId = body?.slotId as string | undefined;

  if (!fileId || !slotId) {
    return NextResponse.json({ message: "fileId and slotId are required." }, { status: 400 });
  }
  const tierLabel = (body?.tierLabel as string | undefined) ?? slotId;

  const file = await db.fileRecord.findFirst({
    where: { id: fileId, sessionId: params.id },
  });
  if (!file) {
    return NextResponse.json({ message: "File not found in this session." }, { status: 404 });
  }

  const existing = await db.portfolioSlotAssignment.findUnique({ where: { slotId } });
  const nextVersion = existing ? existing.version + 1 : 1;

  const assignment = await db.portfolioSlotAssignment.upsert({
    where: { slotId },
    update: {
      fileId: file.id,
      sourceR2Key: file.r2Key,
      processedR2Key: file.r2Key,
      tierLabel,
      status: "READY",
      version: nextVersion,
      lastSyncedAt: new Date(),
    },
    create: {
      slotId,
      tierLabel,
      fileId: file.id,
      sourceR2Key: file.r2Key,
      processedR2Key: file.r2Key,
      status: "READY",
      version: 1,
      lastSyncedAt: new Date(),
    },
    include: { file: true },
  });

  emitAssignmentToWebsite({
    assignmentId: assignment.id,
    slotId: assignment.slotId,
    tierLabel: assignment.tierLabel,
    version: assignment.version,
    fileId: assignment.fileId,
    processedR2Key: assignment.processedR2Key,
    checksum: assignment.checksum,
  }).catch(() => {
    // Keep API responsive even if website sync is unavailable.
  });

  return NextResponse.json({
    assignment: serializeAssignment(assignment),
  });
}
