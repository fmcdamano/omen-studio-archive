import { FolderOpen, FileText, HardDrive, LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon: "folder" | "file" | "hard-drive";
}

const ICON_MAP: Record<string, LucideIcon> = {
  folder: FolderOpen,
  file: FileText,
  "hard-drive": HardDrive,
};

export default function StatCard({ label, value, icon }: StatCardProps) {
  const Icon = ICON_MAP[icon] ?? FolderOpen;

  return (
    <div className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] p-5 flex items-center gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-[8px] bg-[#F59E0B]/10 flex items-center justify-center">
        <Icon className="h-5 w-5 text-[#F59E0B]" />
      </div>
      <div>
        <p className="text-[32px] font-semibold text-[#111111] dark:text-[#F5F5F5] leading-none">{value}</p>
        <p className="text-xs text-[#666666] dark:text-[#888888] mt-1 uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );
}
