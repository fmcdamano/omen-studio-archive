"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import TagBadge from "@/components/shared/TagBadge";
import { TAG_PRESETS } from "@/types";

interface TagEditorInlineProps {
  sessionId: string;
  initialTags: string[];
}

export default function TagEditorInline({ sessionId, initialTags }: TagEditorInlineProps) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [customInput, setCustomInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [showInput, setShowInput] = useState(false);

  async function saveTags(nextTags: string[]) {
    setSaving(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/tags`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags: nextTags }),
      });
      if (!res.ok) throw new Error("Save failed");
      setTags(nextTags);
      toast.success("Tags updated");
    } catch {
      toast.error("Failed to save tags. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function removeTag(tag: string) {
    saveTags(tags.filter((t) => t !== tag));
  }

  function addPreset(tag: string) {
    if (!tags.includes(tag)) saveTags([...tags, tag]);
  }

  function addCustom() {
    const t = customInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      saveTags([...tags, t]);
      setCustomInput("");
      setShowInput(false);
    }
  }

  const availablePresets = TAG_PRESETS.filter((p) => !tags.includes(p));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        {tags.map((tag) => (
          <TagBadge key={tag} label={tag} onRemove={() => removeTag(tag)} />
        ))}
        {!showInput && (
          <button
            onClick={() => setShowInput(true)}
            disabled={saving}
            aria-label="Add tag"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs border border-dashed border-[#D4D4D4] dark:border-[#3A3A3A] text-[#666666] dark:text-[#888888] hover:border-[#F59E0B]/40 hover:text-[#F59E0B] transition-colors disabled:opacity-50"
          >
            <Plus className="h-3 w-3" />
            Add tag
          </button>
        )}
      </div>

      {showInput && (
        <div className="bg-[#F9F9F9] dark:bg-[#0F0F0F] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[8px] p-3 space-y-3">
          {availablePresets.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {availablePresets.map((preset) => (
                <button
                  key={preset}
                  onClick={() => addPreset(preset)}
                  className="px-2.5 py-0.5 rounded-full text-xs border border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:border-[#F59E0B]/40 hover:text-[#F59E0B] capitalize transition-colors"
                >
                  + {preset}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustom()}
              placeholder="Custom tag…"
              autoFocus
              className="flex-1 bg-white dark:bg-[#1A1A1A] border border-[#D4D4D4] dark:border-[#2A2A2A] rounded-[8px] px-3 py-1.5 text-xs text-[#111111] dark:text-[#F5F5F5] placeholder-[#666666] dark:placeholder-[#888888] focus:outline-none focus:border-[#F59E0B] transition-colors"
            />
            <button
              onClick={addCustom}
              className="px-3 py-1.5 rounded-[8px] bg-[#F59E0B] text-[#0F0F0F] text-xs font-semibold hover:bg-[#D97706] transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => { setShowInput(false); setCustomInput(""); }}
              className="px-3 py-1.5 rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] text-xs hover:text-[#111111] dark:hover:text-[#F5F5F5] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
