"use client";

import { useRef, useState, useCallback } from "react";
import { UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatBytes } from "@/lib/utils/folderName";
import { ACCEPTED_RAW_EXTENSIONS } from "@/types";

interface UploadDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

const ACCEPTED_ATTR = ACCEPTED_RAW_EXTENSIONS.join(",");

export default function UploadDropzone({ onFilesSelected, disabled = false }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    const files = Array.from(fileList);
    setSelectedFiles(files);
    onFilesSelected(files);
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (disabled) return;
      handleFiles(e.dataTransfer.files);
    },
    [disabled]
  );

  function removeFile(index: number) {
    const next = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(next);
    onFilesSelected(next);
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-[12px] p-10 text-center cursor-pointer transition-colors",
          dragging
            ? "border-[#F59E0B] bg-[#F59E0B]/5"
            : "border-[#D4D4D4] dark:border-[#2A2A2A] hover:border-[#BBBBBB] dark:hover:border-[#3A3A3A] bg-[#F9F9F9] dark:bg-[#1A1A1A]",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_ATTR}
          className="hidden"
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
        />
        <UploadCloud
          className={cn(
            "h-10 w-10 mx-auto mb-3",
            dragging ? "text-[#F59E0B]" : "text-[#D4D4D4] dark:text-[#3A3A3A]"
          )}
          strokeWidth={1.5}
        />
        <p className="text-sm text-[#666666] dark:text-[#888888]">
          {/* {COPY: dropzone instruction text, 1 short line} */}
          Drag RAW files here, or{" "}
          <span className="text-[#F59E0B]">click to browse</span>
        </p>
        <p className="text-xs text-[#BBBBBB] dark:text-[#3A3A3A] mt-1">
          CR2 · CR3 · NEF · ARW · DNG · RAF · RW2 · JPEG
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <ul className="space-y-1.5 max-h-48 overflow-y-auto">
          {selectedFiles.map((file, i) => (
            <li
              key={`${file.name}-${i}`}
              className="flex items-center justify-between gap-3 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[8px] px-3 py-2 text-xs"
            >
              <span className="text-[#111111] dark:text-[#F5F5F5] font-mono truncate">{file.name}</span>
              <span className="text-[#666666] dark:text-[#888888] whitespace-nowrap">
                {formatBytes(file.size)}
              </span>
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                  aria-label={`Remove ${file.name}`}
                  className="text-[#666666] dark:text-[#888888] hover:text-[#EF4444] transition-colors flex-shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
