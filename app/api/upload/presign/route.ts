import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getPresignedPutUrl } from "@/lib/r2";
import type { PresignedPutRequest } from "@/types";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: PresignedPutRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const { r2Key, contentType } = body;

  if (!r2Key || !contentType) {
    return NextResponse.json(
      { message: "r2Key and contentType are required" },
      { status: 400 }
    );
  }

  try {
    const url = await getPresignedPutUrl(r2Key, contentType, 3600);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[presign] Failed to generate presigned PUT URL:", err);
    return NextResponse.json(
      { message: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
