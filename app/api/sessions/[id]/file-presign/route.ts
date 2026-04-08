import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPresignedGetUrl } from "@/lib/r2";

interface Params {
  params: { id: string };
}

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const key = req.nextUrl.searchParams.get("key");
  if (!key) {
    return NextResponse.json({ message: "key query parameter is required" }, { status: 400 });
  }

  // Verify the file belongs to this session before issuing a presigned URL
  const file = await db.fileRecord.findFirst({
    where: { sessionId: params.id, r2Key: key },
  });

  if (!file) {
    return NextResponse.json({ message: "File not found in this session" }, { status: 404 });
  }

  // 15-minute expiry — short-lived, safe for in-browser thumbnail and preview use
  const url = await getPresignedGetUrl(key, 900);

  return NextResponse.json({ url });
}
