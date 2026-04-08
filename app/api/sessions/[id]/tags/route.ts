import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

interface Params {
  params: { id: string };
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: { tags: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body.tags)) {
    return NextResponse.json({ message: "tags must be an array" }, { status: 400 });
  }

  const existing = await db.session.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  const updated = await db.session.update({
    where: { id: params.id },
    data: { tags: body.tags.join(",") },
  });

  return NextResponse.json({
    id: updated.id,
    tags: updated.tags,
  });
}
