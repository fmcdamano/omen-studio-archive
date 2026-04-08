import { FolderOpen } from "lucide-react";
import { buildFolderName } from "@/lib/utils/folderName";

interface FolderNamePreviewProps {
  lastName: string;
  firstName: string;
  year: number;
  month: number;
  tags: string[];
}

export default function FolderNamePreview({
  lastName,
  firstName,
  year,
  month,
  tags,
}: FolderNamePreviewProps) {
  const hasRequiredFields = lastName.trim() && firstName.trim();
  const folderName = hasRequiredFields
    ? buildFolderName(lastName, firstName, year, month, tags)
    : null;

  return (
    <div className="bg-[#F9F9F9] dark:bg-[#0F0F0F] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[8px] px-4 py-3 flex items-center gap-3">
      <FolderOpen className="h-4 w-4 text-[#F59E0B] flex-shrink-0" />
      {folderName ? (
        <span className="text-sm font-mono text-[#F59E0B] break-all">{folderName}</span>
      ) : (
        <span className="text-sm text-[#666666] dark:text-[#888888]">
          Enter a last and first name to preview folder name…
        </span>
      )}
    </div>
  );
}
