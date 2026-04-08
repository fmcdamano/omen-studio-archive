import { cn } from "@/lib/utils/cn";

interface FilterChipProps {
  label: string;
  active: boolean;
  onToggle: () => void;
}

export default function FilterChip({ label, active, onToggle }: FilterChipProps) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "px-3 py-1 rounded-full text-xs font-medium border transition-colors capitalize",
        active
          ? "bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#F59E0B]"
          : "bg-transparent border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:border-[#BBBBBB] dark:hover:border-[#3A3A3A] hover:text-[#111111] dark:hover:text-[#F5F5F5]"
      )}
    >
      {label}
    </button>
  );
}
