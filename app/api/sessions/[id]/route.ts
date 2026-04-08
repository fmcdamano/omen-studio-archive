import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

interface Params {
  params: { id: string };
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const existing = await db.session.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  // TODO [PHASE 2]: Delete corresponding R2 objects before removing DB records.
  // In Phase 1, R2 files are intentionally preserved to prevent accidental
  // data loss. Implement deleteFolder(existing.folderName) from lib/r2.ts
  // once a proper audit/confirmation workflow is in place.

  await db.session.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
