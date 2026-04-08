"use client";

import { useState, useEffect } from "react";
import { Camera } from "lucide-react";
import type { FileRecord } from "@/types";

interface FileGridProps {
  files: FileRecord[];
  sessionId: string;
  onFileClick: (file: FileRecord, previewUrl?: string) => void;
}

const PREVIEWABLE_EXTENSIONS = [".jpg", ".jpeg"];

function isPreviewable(filename: string): boolean {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  return PREVIEWABLE_EXTENSIONS.includes(ext);
}

function getExtension(filename: string): string {
  return filename.slice(filename.lastIndexOf(".") + 1).toUpperCase();
}

interface GridCellProps {
  file: FileRecord;
  sessionId: string;
  onClick: (file: FileRecord, previewUrl?: string) => void;
}

function GridCell({ file, sessionId, onClick }: GridCellProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const canPreview = isPreviewable(file.filename) && !loadError;

  useEffect(() => {
    if (!isPreviewable(file.filename)) return;

    // Fetch a 15-min presigned URL for the thumbnail
    fetch(`/api/sessions/${sessionId}/file-presign?key=${encodeURIComponent(file.r2Key)}`)
      .then((res) => res.json())
      .then((data) => setPreviewUrl(data.url))
      .catch(() => setLoadError(true));
  }, [file.r2Key, file.filename, sessionId]);

  return (
    <button
      onClick={() => onClick(file, previewUrl ?? undefined)}
      className="group relative aspect-square w-full overflow-hidden rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] bg-[#F0F0F0] dark:bg-[#1A1A1A] hover:border-[#F59E0B]/60 transition-colors text-left"
    >
      {canPreview && previewUrl ? (
        <img
          src={previewUrl}
          alt={file.filename}
          className="w-full h-full object-cover"
          onError={() => setLoadError(true)}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-2">
          <Camera className="h-8 w-8 text-[#D4D4D4] dark:text-[#3A3A3A]" strokeWidth={1.5} />
          <span className="text-[10px] font-mono font-semibold text-[#666666] dark:text-[#888888]">
            {getExtension(file.filename)}
          </span>
        </div>
      )}

      {/* Filename overlay on hover */}
      <div className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-[10px] text-white font-mono truncate">{file.filename}</p>
      </div>
    </button>
  );
}

export default function FileGrid({ files, sessionId, onFileClick }: FileGridProps) {
  if (files.length === 0) {
    return (
      <p className="text-sm text-[#666666] dark:text-[#888888] py-6 text-center">
        No files in this session.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3">
      {files.map((file) => (
        <GridCell
          key={file.id}
          file={file}
          sessionId={sessionId}
          onClick={onFileClick}
        />
      ))}
    </div>
  );
}
