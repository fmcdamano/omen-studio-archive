import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildFolderName } from "@/lib/utils/folderName";
import type { CreateSessionPayload } from "@/types";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: CreateSessionPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const { lastName, firstName, year, month, tags, files } = body;

  if (!lastName || !firstName || !year || !month) {
    return NextResponse.json(
      { message: "lastName, firstName, year, and month are required" },
      { status: 400 }
    );
  }

  const folderName = buildFolderName(lastName, firstName, year, month, tags ?? []);

  // Reject if a session with this exact folder name already exists
  const existing = await db.session.findUnique({ where: { folderName } });
  if (existing) {
    return NextResponse.json(
      { message: `A session already exists with folder name "${folderName}"` },
      { status: 409 }
    );
  }

  const totalBytes = files.reduce((sum, f) => sum + BigInt(f.sizeBytes), 0n);

  const newSession = await db.session.create({
    data: {
      lastName,
      firstName,
      year,
      month,
      folderName,
      tags: tags.join(","),
      fileCount: files.length,
      storageBytes: totalBytes,
      files: {
        create: files.map((f) => ({
          filename: f.filename,
          sizeBytes: BigInt(f.sizeBytes),
          r2Key: f.r2Key,
        })),
      },
    },
  });

  return NextResponse.json({ sessionId: newSession.id }, { status: 201 });
}
