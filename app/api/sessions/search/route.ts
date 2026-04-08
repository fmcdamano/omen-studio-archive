import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { SearchResponse } from "@/types";

const PAGE_SIZE = 12;

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q")?.trim() ?? "";
  const year = searchParams.get("year");
  const tag = searchParams.get("tag")?.trim().toLowerCase();
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const skip = (page - 1) * PAGE_SIZE;

  // Build the Prisma WHERE clause
  // SQLite doesn't support full-text search natively, so we use contains filters
  const where: Record<string, unknown> = {};
  const andConditions: Record<string, unknown>[] = [];

  if (q) {
    andConditions.push({
      OR: [
        { lastName: { contains: q } },
        { firstName: { contains: q } },
        { tags: { contains: q } },
        { folderName: { contains: q } },
        // Year and month search via folderName already covers year/month strings
      ],
    });
  }

  if (year) {
    andConditions.push({ year: parseInt(year, 10) });
  }

  if (tag) {
    // Tags are stored as comma-separated string; match as substring
    andConditions.push({ tags: { contains: tag } });
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const [sessions, total] = await Promise.all([
    db.session.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    db.session.count({ where }),
  ]);

  const response: SearchResponse = {
    sessions: sessions.map((s) => ({
      ...s,
      storageBytes: String(s.storageBytes),
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    })),
    total,
    page,
    pageSize: PAGE_SIZE,
  };

  return NextResponse.json(response);
}
