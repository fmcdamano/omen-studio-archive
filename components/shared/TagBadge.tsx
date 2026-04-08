import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { getTagVariant } from "@/types";

interface TagBadgeProps {
  label: string;
  onRemove?: () => void;
}

export default function TagBadge({ label, onRemove }: TagBadgeProps) {
  const variant = getTagVariant(label);
  const isAmber = variant === "amber";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium",
        isAmber
          ? "bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30"
          : "bg-[#F0F0F0] dark:bg-[#2A2A2A] text-[#666666] dark:text-[#888888] border border-[#E5E5E5] dark:border-[#3A3A3A]"
      )}
    >
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={`Remove tag ${label}`}
          className={cn(
            "ml-0.5 rounded-full hover:opacity-70 transition-opacity",
            isAmber ? "text-[#F59E0B]" : "text-[#666666] dark:text-[#888888]"
          )}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}
