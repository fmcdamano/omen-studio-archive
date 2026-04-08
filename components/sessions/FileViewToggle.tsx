import { LayoutList, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface FileViewToggleProps {
  view: "list" | "grid";
  onChange: (view: "list" | "grid") => void;
}

export default function FileViewToggle({ view, onChange }: FileViewToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-[#F0F0F0] dark:bg-[#0F0F0F] rounded-[8px] p-1">
      <button
        onClick={() => onChange("list")}
        aria-label="List view"
        aria-pressed={view === "list"}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors",
          view === "list"
            ? "bg-white dark:bg-[#1A1A1A] text-[#111111] dark:text-[#F5F5F5] shadow-sm"
            : "text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5]"
        )}
      >
        <LayoutList className="h-3.5 w-3.5" />
        List
      </button>
      <button
        onClick={() => onChange("grid")}
        aria-label="Grid view"
        aria-pressed={view === "grid"}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors",
          view === "grid"
            ? "bg-white dark:bg-[#1A1A1A] text-[#111111] dark:text-[#F5F5F5] shadow-sm"
            : "text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5]"
        )}
      >
        <LayoutGrid className="h-3.5 w-3.5" />
        Grid
      </button>
    </div>
  );
}
