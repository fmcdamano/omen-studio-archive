"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useUploadStore } from "@/lib/stores/uploadStore";
import UploadJobRow from "./UploadJobRow";

export default function UploadQueuePanel() {
  const jobs = useUploadStore((s) => s.jobs);
  const clearCompleted = useUploadStore((s) => s.clearCompleted);
  const [collapsed, setCollapsed] = useState(false);

  if (jobs.length === 0) return null;

  const activeCount = jobs.filter((j) =>
    ["queued", "uploading", "retrying"].includes(j.status)
  ).length;
  const errorCount = jobs.filter((j) => j.status === "error").length;
  const doneCount = jobs.filter((j) => j.status === "done").length;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-xl mx-4 mb-4 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] shadow-2xl overflow-hidden">
        {/* Panel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E5E5] dark:border-[#2A2A2A]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">Uploads</span>
            {activeCount > 0 && (
              <span className="text-xs bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20 rounded-full px-2 py-0.5">
                {activeCount} active
              </span>
            )}
            {errorCount > 0 && (
              <span className="text-xs bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20 rounded-full px-2 py-0.5">
                {errorCount} failed
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {doneCount > 0 && activeCount === 0 && errorCount === 0 && (
              <button
                onClick={clearCompleted}
                aria-label="Dismiss completed uploads"
                className="text-xs text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] px-2 py-1 transition-colors"
              >
                Dismiss
              </button>
            )}
            <button
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand upload panel" : "Collapse upload panel"}
              className="text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] p-1 transition-colors"
            >
              {collapsed ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="px-4 divide-y divide-[#E5E5E5] dark:divide-[#2A2A2A] max-h-60 overflow-y-auto">
            {jobs.map((job) => (
              <UploadJobRow key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
