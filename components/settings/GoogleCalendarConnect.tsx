"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export type GoogleQueryFlag = "connected" | "disconnected" | "error" | null;

interface GoogleCalendarConnectProps {
  initialConnected: boolean;
  initialCalendarId?: string;
  initialConnectedAt?: string;
  queryFlag?: GoogleQueryFlag;
  errorMessage?: string | null;
}

function formatConnectedDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function GoogleCalendarConnect({
  initialConnected,
  initialCalendarId,
  initialConnectedAt,
  queryFlag,
  errorMessage,
}: GoogleCalendarConnectProps) {
  const router = useRouter();
  const [connected, setConnected] = useState(initialConnected);
  const [calendarId, setCalendarId] = useState(initialCalendarId ?? "");
  const [connectedAt, setConnectedAt] = useState(initialConnectedAt ?? "");
  const [loading, setLoading] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const queryHandled = useRef(false);

  useEffect(() => {
    if (!queryFlag || queryHandled.current) return;
    queryHandled.current = true;
    if (queryFlag === "connected") {
      toast.success("Google Calendar connected.");
      router.replace("/settings");
    } else if (queryFlag === "disconnected") {
      toast.message("Google Calendar disconnected.");
      router.replace("/settings");
    } else if (queryFlag === "error") {
      toast.error(
        errorMessage ? `Google: ${errorMessage}` : "Google sign-in was cancelled or failed.",
      );
      router.replace("/settings");
    }
  }, [queryFlag, errorMessage, router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/settings/google-status", { credentials: "include" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          connected: boolean;
          calendarId?: string;
          connectedAt?: string;
        };
        if (cancelled) return;
        setConnected(data.connected);
        setCalendarId(data.calendarId ?? "");
        setConnectedAt(data.connectedAt ?? "");
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDisconnect() {
    setDisconnecting(true);
    try {
      const res = await fetch("/api/auth/google", { method: "DELETE", credentials: "include" });
      if (!res.ok) {
        toast.error("Could not disconnect Google Calendar.");
        return;
      }
      setConnected(false);
      setCalendarId("");
      setConnectedAt("");
      toast.message("Google Calendar disconnected.");
      router.refresh();
    } finally {
      setDisconnecting(false);
    }
  }

  if (loading && !connected && !initialConnected) {
    return (
      <div className="flex items-center gap-2 text-sm text-[#666666] dark:text-[#888888]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Checking connection…
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#666666] dark:text-[#888888]">
          Sync your bookings automatically to your Google Calendar.
        </p>
        <Link
          href="/api/auth/google"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#F59E0B] hover:bg-[#D97706] text-[#0F0F0F] text-sm font-semibold transition-colors"
        >
          <Calendar className="h-4 w-4" />
          Connect Google Calendar
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#111111] dark:text-[#F5F5F5]">Connected</p>
          <p className="text-sm text-[#666666] dark:text-[#888888] mt-1 break-all">
            Calendar: <span className="text-[#111111] dark:text-[#F5F5F5]">{calendarId || "—"}</span>
          </p>
          {connectedAt ? (
            <p className="text-xs text-[#666666] dark:text-[#888888] mt-1">
              Connected on {formatConnectedDate(connectedAt)}
            </p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={handleDisconnect}
        disabled={disconnecting}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm font-medium text-[#EF4444] hover:bg-[#EF4444]/10 border border-transparent hover:border-[#EF4444]/20 transition-colors disabled:opacity-50"
      >
        {disconnecting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Disconnect
      </button>
    </div>
  );
}
