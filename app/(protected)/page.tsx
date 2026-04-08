import { db } from "@/lib/db";
import Link from "next/link";
import { Upload } from "lucide-react";
import StatCard from "@/components/shared/StatCard";
import SessionGrid from "@/components/sessions/SessionGrid";
import { formatBytes } from "@/lib/utils/folderName";
import type { SessionRecord } from "@/types";

async function getDashboardStats() {
  const [sessionCount, fileAggregate, storageAggregate] = await Promise.all([
    db.session.count(),
    db.fileRecord.count(),
    db.fileRecord.aggregate({ _sum: { sizeBytes: true } }),
  ]);
  return {
    totalSessions: sessionCount,
    totalFiles: fileAggregate,
    storageBytes: String(storageAggregate._sum.sizeBytes ?? 0n),
  };
}

async function getRecentSessions(): Promise<SessionRecord[]> {
  const sessions = await db.session.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return sessions.map((s) => ({
    ...s,
    storageBytes: String(s.storageBytes),
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }));
}

export default async function DashboardPage() {
  const [stats, recentSessions] = await Promise.all([
    getDashboardStats(),
    getRecentSessions(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#111111] dark:text-[#F5F5F5]">Dashboard</h1>
          <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
            {/* {COPY: dashboard subtitle, 1 short sentence, utilitarian tone} */}
            Your session library at a glance.
          </p>
        </div>
        <Link
          href="/upload"
          className="flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F0F0F] font-semibold rounded-[8px] px-5 py-2.5 text-sm transition-colors"
        >
          <Upload className="h-4 w-4" />
          Upload New Session
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Sessions" value={stats.totalSessions.toLocaleString()} icon="folder" />
        <StatCard label="Total Files" value={stats.totalFiles.toLocaleString()} icon="file" />
        <StatCard label="Storage Used" value={formatBytes(stats.storageBytes)} icon="hard-drive" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-medium text-[#111111] dark:text-[#F5F5F5]">Recent Sessions</h2>
          <Link href="/sessions" className="text-sm text-[#666666] dark:text-[#888888] hover:text-[#F59E0B] transition-colors">
            View all →
          </Link>
        </div>
        <SessionGrid sessions={recentSessions} loading={false} />
      </div>
    </div>
  );
}
