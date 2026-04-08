"use client";

import { RefreshCw, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import ProgressBar from "@/components/shared/ProgressBar";
import { useUploadStore } from "@/lib/stores/uploadStore";
import type { UploadJob } from "@/types";
import { cn } from "@/lib/utils/cn";

interface UploadJobRowProps {
  job: UploadJob;
}

export default function UploadJobRow({ job }: UploadJobRowProps) {
  const retryJob = useUploadStore((s) => s.retryJob);

  const statusIcon = {
    queued: <Loader2 className="h-4 w-4 text-[#888888] animate-spin" />,
    uploading: <Loader2 className="h-4 w-4 text-[#F59E0B] animate-spin" />,
    retrying: <RefreshCw className="h-4 w-4 text-[#D97706] animate-spin" />,
    done: <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />,
    error: <XCircle className="h-4 w-4 text-[#EF4444]" />,
  }[job.status];

  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex-shrink-0">{statusIcon}</div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "text-xs font-mono truncate",
              job.status === "error" ? "text-[#EF4444]" : "text-[#111111] dark:text-[#F5F5F5]"
            )}
          >
            {job.filename}
          </span>
          <span className="text-xs text-[#666666] dark:text-[#888888] whitespace-nowrap flex-shrink-0">
            {job.status === "done"
              ? "Done"
              : job.status === "error"
              ? "Failed"
              : job.status === "retrying"
              ? `Retrying (${job.retryCount}/3)…`
              : `${job.progress}%`}
          </span>
        </div>
        <ProgressBar value={job.progress} status={job.status} />
      </div>

      {job.status === "error" && (
        <button
          onClick={() => retryJob(job.id)}
          aria-label={`Retry upload for ${job.filename}`}
          className="flex-shrink-0 text-xs text-[#666666] dark:text-[#888888] hover:text-[#F59E0B] border border-[#D4D4D4] dark:border-[#2A2A2A] hover:border-[#F59E0B]/40 rounded-[6px] px-2 py-1 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
