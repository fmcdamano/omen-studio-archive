"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import SearchBar from "@/components/shared/SearchBar";
import FilterChip from "@/components/shared/FilterChip";
import SessionGrid from "@/components/sessions/SessionGrid";
import EmptyState from "@/components/shared/EmptyState";
import type { SearchResponse, SessionRecord } from "@/types";
import { TAG_PRESETS } from "@/types";

const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function SessionsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(Number(searchParams.get("page") ?? 1));

  const query = searchParams.get("q") ?? "";
  const activeYear = searchParams.get("year") ?? "";
  const activeTag = searchParams.get("tag") ?? "";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) { params.set(key, value); } else { params.delete(key); }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (activeYear) params.set("year", activeYear);
    if (activeTag) params.set("tag", activeTag);
    params.set("page", String(page));

    try {
      const res = await fetch(`/api/sessions/search?${params.toString()}`);
      if (!res.ok) throw new Error("Search failed");
      const data: SearchResponse = await res.json();
      setSessions(data.sessions);
      setTotal(data.total);
    } catch {
      setSessions([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [query, activeYear, activeTag, page]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const totalPages = Math.ceil(total / 12);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111] dark:text-[#F5F5F5]">Sessions</h1>
        <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
          {total > 0 ? `${total} session${total !== 1 ? "s" : ""} found` : "Search or filter your session library."}
        </p>
      </div>

      <div className="space-y-3">
        <SearchBar value={query} onChange={(v) => updateParam("q", v)} placeholder="Search by name, tag, year…" />

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-[#666666] dark:text-[#888888] self-center mr-1">Year:</span>
          {YEAR_OPTIONS.map((year) => (
            <FilterChip key={year} label={String(year)} active={activeYear === String(year)} onToggle={() => updateParam("year", activeYear === String(year) ? "" : String(year))} />
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-[#666666] dark:text-[#888888] self-center mr-1">Tag:</span>
          {TAG_PRESETS.map((tag) => (
            <FilterChip key={tag} label={tag} active={activeTag === tag} onToggle={() => updateParam("tag", activeTag === tag ? "" : tag)} />
          ))}
        </div>
      </div>

      {!loading && sessions.length === 0 ? (
        <EmptyState message="No sessions found." action={{ label: "Upload a new session", href: "/upload" }} />
      ) : (
        <SessionGrid sessions={sessions} loading={loading} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 text-sm rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] disabled:opacity-40 transition-colors"
          >
            ← Prev
          </button>
          <span className="text-sm text-[#666666] dark:text-[#888888]">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 text-sm rounded-[8px] border border-[#D4D4D4] dark:border-[#2A2A2A] text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] disabled:opacity-40 transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
