"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/shared/ConfirmModal";

interface DeleteSessionButtonProps {
  sessionId: string;
}

export default function DeleteSessionButton({ sessionId }: DeleteSessionButtonProps) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    setShowModal(false);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Session deleted from database.");
      router.push("/sessions");
    } catch {
      toast.error("Failed to delete session. Try again.");
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        disabled={deleting}
        className="flex items-center gap-2 px-4 py-2 rounded-[8px] border border-[#EF4444]/30 text-sm text-[#EF4444] hover:bg-[#EF4444]/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {deleting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
        {deleting ? "Deleting…" : "Delete Session"}
      </button>

      {showModal && (
        <ConfirmModal
          title="Delete Session"
          description="This removes the session and all file records from the database. R2 objects are not deleted in Phase 1. This action cannot be undone."
          confirmLabel="Delete"
          destructive
          onConfirm={handleDelete}
          onCancel={() => setShowModal(false)}
        />
      )}
    </>
  );
}
