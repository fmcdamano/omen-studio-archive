import { FileText } from "lucide-react";
import { formatBytes } from "@/lib/utils/folderName";
import type { FileRecord } from "@/types";

const PAGE_SIZE = 20;

interface FileListProps {
  files: FileRecord[];
  onFileClick: (file: FileRecord) => void;
  page: number;
  onPageChange: (page: number) => void;
}

export default function FileList({ files, onFileClick, page, onPageChange }: FileListProps) {
  const totalPages = Math.ceil(files.length / PAGE_SIZE);
  const paginated = files.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (files.length === 0) {
    return (
      <p className="text-sm text-[#666666] dark:text-[#888888] py-6 text-center">
        No files in this session.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E5E5] dark:border-[#2A2A2A]">
              <th className="text-left px-5 py-3 text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest font-medium">
                Filename
              </th>
              <th className="text-right px-5 py-3 text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest font-medium">
                Size
              </th>
              <th className="text-right px-5 py-3 text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest font-medium hidden sm:table-cell">
                Type
              </th>
              <th className="text-right px-5 py-3 text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest font-medium hidden sm:table-cell">
                Uploaded
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((file, i) => (
              <tr
                key={file.id}
                onClick={() => onFileClick(file)}
                className={`cursor-pointer hover:bg-[#F9F9F9] dark:hover:bg-[#222222] transition-colors ${
                  i < paginated.length - 1 ? "border-b border-[#E5E5E5] dark:border-[#2A2A2A]" : ""
                }`}
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#666666] dark:text-[#888888] flex-shrink-0" />
                    <span className="text-[#111111] dark:text-[#F5F5F5] font-mono text-xs break-all">
                      {file.filename}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3 text-right text-[#666666] dark:text-[#888888] text-xs whitespace-nowrap">
                  {formatBytes(file.sizeBytes)}
                </td>
                <td className="px-5 py-3 text-right text-[#666666] dark:text-[#888888] text-xs whitespace-nowrap hidden sm:table-cell font-mono">
                  {file.filename.slice(file.filename.lastIndexOf(".") + 1).toUpperCase()}
                </td>
                <td className="px-5 py-3 text-right text-[#666666] dark:text-[#888888] text-xs whitespace-nowrap hidden sm:table-cell">
                  {new Date(file.uploadedAt).toLocaleDateString("en-PH", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#666666] dark:text-[#888888]">
          <span>
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, files.length)} of {files.length} files
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] hover:text-[#111111] dark:hover:text-[#F5F5F5] disabled:opacity-40 transition-colors"
            >
              ← Prev
            </button>
            <span>
              {page} / {totalPages}
            </span>
            <button
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] hover:text-[#111111] dark:hover:text-[#F5F5F5] disabled:opacity-40 transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
