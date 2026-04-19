"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { FileRecord } from "@/types";

interface SlotSpec {
  slotId: string;
  label: string;
}

interface Assignment {
  id: string;
  slotId: string;
  tierLabel: string;
  fileId: string;
  version: number;
  status: string;
  file?: FileRecord;
}

interface Props {
  sessionId: string;
  files: FileRecord[];
}

export default function PhotoAssignmentPanel({ sessionId, files }: Props) {
  const [slots, setSlots] = useState<SlotSpec[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [slotId, setSlotId] = useState("");
  const [fileId, setFileId] = useState(files[0]?.id ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/sessions/${sessionId}/assignments`)
      .then((res) => res.json())
      .then((data) => {
        setSlots(data.manifest?.slots ?? []);
        setAssignments(data.assignments ?? []);
        if (!slotId && data.manifest?.slots?.[0]?.slotId) {
          setSlotId(data.manifest.slots[0].slotId);
        }
      })
      .catch(() => toast.error("Failed to load website slot manifest."));
  }, [sessionId, slotId]);

  const fileOptions = useMemo(
    () => files.map((file) => ({ id: file.id, label: file.filename })),
    [files]
  );

  async function handleAssign() {
    if (!slotId || !fileId) return;
    setSaving(true);
    const selectedSlot = slots.find((slot) => slot.slotId === slotId);

    try {
      const res = await fetch(`/api/sessions/${sessionId}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId,
          fileId,
          tierLabel: selectedSlot?.label ?? slotId,
        }),
      });

      if (!res.ok) throw new Error("Failed");

      const data = await res.json();
      setAssignments((prev) => {
        const next = prev.filter((item) => item.slotId !== data.assignment.slotId);
        return [data.assignment, ...next];
      });
      toast.success("Slot assignment saved and pushed to website.");
    } catch {
      toast.error("Failed to assign this file to the selected slot.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] p-6 space-y-4">
      <h2 className="text-base font-medium text-[#111111] dark:text-[#F5F5F5]">
        Website Slot Assignments
      </h2>
      <p className="text-sm text-[#666666] dark:text-[#888888]">
        Assign a photo to a website slot. The website stores a local copy and revalidates affected pages.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-[#666666] dark:text-[#888888]">
          Slot
          <select
            value={slotId}
            onChange={(e) => setSlotId(e.target.value)}
            className="mt-1 w-full rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] bg-transparent px-3 py-2 text-sm"
          >
            {slots.map((slot) => (
              <option key={slot.slotId} value={slot.slotId}>
                {slot.label} ({slot.slotId})
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-[#666666] dark:text-[#888888]">
          Photo
          <select
            value={fileId}
            onChange={(e) => setFileId(e.target.value)}
            className="mt-1 w-full rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] bg-transparent px-3 py-2 text-sm"
          >
            {fileOptions.map((file) => (
              <option key={file.id} value={file.id}>
                {file.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        onClick={handleAssign}
        disabled={saving || !slotId || !fileId}
        className="px-4 py-2 rounded-[8px] bg-[#F59E0B] text-[#111111] text-sm font-medium disabled:opacity-50"
      >
        {saving ? "Assigning..." : "Assign to Slot"}
      </button>

      <div className="space-y-2">
        {assignments.map((item) => (
          <div
            key={item.id}
            className="rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] px-3 py-2 text-xs flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-[#111111] dark:text-[#F5F5F5] font-medium">
                {item.tierLabel} ({item.slotId})
              </p>
              <p className="text-[#666666] dark:text-[#888888]">
                {item.file?.filename ?? fileOptions.find((f) => f.id === item.fileId)?.label ?? "Assigned file"}
              </p>
            </div>
            <span className="text-[#666666] dark:text-[#888888]">v{item.version}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
