import SessionCard from "./SessionCard";
import EmptyState from "@/components/shared/EmptyState";
import type { SessionRecord } from "@/types";

interface SessionGridProps {
  sessions: SessionRecord[];
  loading: boolean;
}

export default function SessionGrid({ sessions, loading }: SessionGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-[#E5E5E5] dark:bg-[#1A1A1A] border border-[#D4D4D4] dark:border-[#2A2A2A] rounded-[12px] h-36 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <EmptyState
        message="No sessions yet."
        action={{ label: "Upload your first session", href: "/upload" }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  );
}
