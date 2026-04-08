"use client";

import { useEffect, useRef } from "react";
import { X, Camera } from "lucide-react";
import { formatBytes } from "@/lib/utils/folderName";
import type { FileRecord } from "@/types";

interface FilePreviewModalProps {
  file: FileRecord;
  previewUrl?: string;
  onClose: () => void;
}

const PREVIEWABLE_EXTENSIONS = [".jpg", ".jpeg"];

function isPreviewable(filename: string): boolean {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  return PREVIEWABLE_EXTENSIONS.includes(ext);
}

function getExtension(filename: string): string {
  return filename.slice(filename.lastIndexOf(".") + 1).toUpperCase();
}

export default function FilePreviewModal({ file, previewUrl, onClose }: FilePreviewModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const canPreview = isPreviewable(file.filename) && !!previewUrl;

  // Focus the close button on open
  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  // Close on Escape; trap focus inside modal
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      // Focus trap — keep Tab inside the modal
      if (e.key === "Tab") {
        const modal = document.getElementById("file-preview-modal");
        if (!modal) return;
        const focusable = modal.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${file.filename}`}
      id="file-preview-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] overflow-hidden shadow-2xl">
        {/* Close button */}
        <button
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Close preview"
          className="absolute top-3 right-3 z-10 p-1.5 rounded-[8px] bg-black/30 text-white hover:bg-black/50 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Content */}
        {canPreview ? (
          <img
            src={previewUrl}
            alt={file.filename}
            className="w-full max-h-[80vh] object-contain bg-[#0F0F0F]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-8 gap-4">
            <Camera className="h-16 w-16 text-[#D4D4D4] dark:text-[#3A3A3A]" strokeWidth={1} />
            <span className="text-sm font-mono font-semibold text-[#F59E0B] bg-[#F59E0B]/10 px-3 py-1 rounded-full">
              {getExtension(file.filename)}
            </span>
          </div>
        )}

        {/* File metadata footer */}
        <div className="px-5 py-4 border-t border-[#E5E5E5] dark:border-[#2A2A2A] grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-[10px] text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-0.5">
              Filename
            </p>
            <p className="text-xs font-mono text-[#111111] dark:text-[#F5F5F5] truncate" title={file.filename}>
              {file.filename}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-0.5">
              Size
            </p>
            <p className="text-xs text-[#111111] dark:text-[#F5F5F5]">{formatBytes(file.sizeBytes)}</p>
          </div>
          <div>
            <p className="text-[10px] text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-0.5">
              Format
            </p>
            <p className="text-xs font-mono text-[#111111] dark:text-[#F5F5F5]">
              {getExtension(file.filename)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-0.5">
              Uploaded
            </p>
            <p className="text-xs text-[#111111] dark:text-[#F5F5F5]">
              {new Date(file.uploadedAt).toLocaleDateString("en-PH", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
