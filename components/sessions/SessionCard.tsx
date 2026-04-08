import Link from "next/link";
import { FolderOpen, FileText } from "lucide-react";
import TagBadge from "@/components/shared/TagBadge";
import { formatMonthYear, formatBytes } from "@/lib/utils/folderName";
import type { SessionRecord } from "@/types";

interface SessionCardProps {
  session: SessionRecord;
}

export default function SessionCard({ session }: SessionCardProps) {
  const tags = session.tags ? session.tags.split(",").filter(Boolean) : [];

  return (
    <Link
      href={`/sessions/${session.id}`}
      className="group block bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] p-5 hover:border-[#F59E0B]/40 hover:bg-[#FEFEFE] dark:hover:bg-[#1E1E1E] transition-all"
    >
      <div className="flex items-start gap-3 mb-3">
        <FolderOpen className="h-5 w-5 text-[#F59E0B] mt-0.5 flex-shrink-0" />
        <p className="text-sm font-mono text-[#111111] dark:text-[#F5F5F5] group-hover:text-[#F59E0B] transition-colors leading-snug break-all">
          {session.folderName}
        </p>
      </div>

      <p className="text-xs text-[#666666] dark:text-[#888888] mb-3">
        {session.firstName} {session.lastName} ·{" "}
        {formatMonthYear(session.year, session.month)}
      </p>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {tags.map((tag) => (
            <TagBadge key={tag} label={tag} />
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 text-xs text-[#666666] dark:text-[#888888]">
        <span className="flex items-center gap-1">
          <FileText className="h-3.5 w-3.5" />
          {session.fileCount} file{session.fileCount !== 1 ? "s" : ""}
        </span>
        <span>{formatBytes(session.storageBytes)}</span>
      </div>
    </Link>
  );
}
