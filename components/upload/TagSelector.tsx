"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import TagBadge from "@/components/shared/TagBadge";
import { TAG_PRESETS } from "@/types";

interface TagSelectorProps {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}

export default function TagSelector({ selectedTags, onChange, disabled = false }: TagSelectorProps) {
  const [customInput, setCustomInput] = useState("");

  function togglePreset(tag: string) {
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag));
    } else {
      onChange([...selectedTags, tag]);
    }
  }

  function addCustom() {
    const t = customInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !selectedTags.includes(t)) {
      onChange([...selectedTags, t]);
      setCustomInput("");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {TAG_PRESETS.map((tag) => {
          const active = selectedTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              disabled={disabled}
              onClick={() => togglePreset(tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium border capitalize transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                active
                  ? "bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]"
                  : "bg-transparent border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:border-[#BBBBBB] dark:hover:border-[#3A3A3A] hover:text-[#111111] dark:hover:text-[#F5F5F5]"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
          placeholder="Custom tag…"
          disabled={disabled}
          className="flex-1 bg-white dark:bg-[#0F0F0F] border border-[#D4D4D4] dark:border-[#2A2A2A] rounded-[8px] px-3 py-2 text-xs text-[#111111] dark:text-[#F5F5F5] placeholder-[#666666] dark:placeholder-[#888888] focus:outline-none focus:border-[#F59E0B] transition-colors disabled:opacity-50"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={disabled || !customInput.trim()}
          aria-label="Add custom tag"
          className="px-3 py-2 rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:text-[#F59E0B] hover:border-[#F59E0B]/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedTags.map((tag) => (
            <TagBadge
              key={tag}
              label={tag}
              onRemove={disabled ? undefined : () => onChange(selectedTags.filter((t) => t !== tag))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
