import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

interface Params {
  params: { id: string };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const dbSession = await db.session.findUnique({
    where: { id: params.id },
    include: { files: { orderBy: { uploadedAt: "asc" } } },
  });

  if (!dbSession) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  // Destructure `files` out of the session before spreading so the nested
  // Prisma relation (which still holds BigInt sizeBytes) doesn't leak into
  // the session object and cause JSON.stringify to fail.
  const { files, ...sessionFields } = dbSession;

  return NextResponse.json({
    session: {
      ...sessionFields,
      storageBytes: String(sessionFields.storageBytes),
      createdAt: sessionFields.createdAt.toISOString(),
      updatedAt: sessionFields.updatedAt.toISOString(),
    },
    files: files.map((f) => ({
      ...f,
      sizeBytes: String(f.sizeBytes),
      uploadedAt: f.uploadedAt.toISOString(),
    })),
  });
}
