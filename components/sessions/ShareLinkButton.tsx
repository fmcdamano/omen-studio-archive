"use client";

import { useState } from "react";
import { Link2, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ShareLinkButtonProps {
  sessionId: string;
}

export default function ShareLinkButton({ sessionId }: ShareLinkButtonProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/presign`);
      if (!res.ok) throw new Error("Failed to generate share links");
      const urls = await res.json();

      const text = urls
        .map((u: { filename: string; url: string }) => `${u.filename}\n${u.url}`)
        .join("\n\n");
      await navigator.clipboard.writeText(text);

      setCopied(true);
      toast.success("Share links copied to clipboard (valid 72h)");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("Failed to generate share link. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-sm text-[#666666] dark:text-[#888888] hover:border-[#F59E0B]/40 hover:text-[#F59E0B] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : copied ? (
        <Check className="h-4 w-4 text-[#22C55E]" />
      ) : (
        <Link2 className="h-4 w-4" />
      )}
      {copied ? "Copied!" : "Generate Share Link"}
    </button>
  );
}
