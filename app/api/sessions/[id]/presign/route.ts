import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPresignedGetUrl } from "@/lib/r2";
import type { PresignedGetResponse } from "@/types";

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
    include: { files: true },
  });

  if (!dbSession) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  // Generate presigned GET URLs for all files — 72 hours expiry
  const urls: PresignedGetResponse[] = await Promise.all(
    dbSession.files.map(async (file) => ({
      filename: file.filename,
      url: await getPresignedGetUrl(file.r2Key, 259200),
    }))
  );

  return NextResponse.json(urls);
}
