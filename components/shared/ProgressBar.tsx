import { cn } from "@/lib/utils/cn";
import type { UploadStatus } from "@/types";

interface ProgressBarProps {
  value: number;
  status: UploadStatus;
}

const STATUS_COLOR: Record<UploadStatus, string> = {
  queued: "bg-[#888888]",
  uploading: "bg-[#F59E0B]",
  retrying: "bg-[#D97706]",
  done: "bg-[#22C55E]",
  error: "bg-[#EF4444]",
};

export default function ProgressBar({ value, status }: ProgressBarProps) {
  const color = STATUS_COLOR[status];
  const width = status === "done" ? 100 : status === "error" ? 100 : value;

  return (
    <div className="w-full h-1 bg-[#2A2A2A] rounded-full overflow-hidden">
      <div
        role="progressbar"
        aria-valuenow={width}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Upload progress: ${width}%`}
        className={cn("h-full rounded-full transition-all duration-300", color, {
          "animate-pulse": status === "retrying",
        })}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
