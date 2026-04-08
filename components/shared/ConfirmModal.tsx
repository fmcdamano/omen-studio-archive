"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export default function ConfirmModal({
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-desc"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
    >
      <div className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h2 id="confirm-title" className="text-base font-semibold text-[#111111] dark:text-[#F5F5F5]">
            {title}
          </h2>
          <button
            onClick={onCancel}
            aria-label="Close modal"
            className="text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] transition-colors mt-0.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p id="confirm-desc" className="text-sm text-[#666666] dark:text-[#888888] mb-6">
          {description}
        </p>
        <div className="flex gap-3 justify-end">
          <button
            ref={cancelRef}
            onClick={onCancel}
            className="px-4 py-2 rounded-[8px] text-sm border border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] hover:border-[#BBBBBB] dark:hover:border-[#3A3A3A] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-[8px] text-sm font-semibold transition-colors ${
              destructive
                ? "bg-[#EF4444] hover:bg-[#DC2626] text-white"
                : "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F0F0F]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
