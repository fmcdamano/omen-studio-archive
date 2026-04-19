"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import TagBadge from "@/components/shared/TagBadge";
import FileList from "@/components/sessions/FileList";
import FileGrid from "@/components/sessions/FileGrid";
import FileViewToggle from "@/components/sessions/FileViewToggle";
import FilePreviewModal from "@/components/sessions/FilePreviewModal";
import ShareLinkButton from "@/components/sessions/ShareLinkButton";
import TagEditorInline from "@/components/sessions/TagEditorInline";
import DeleteSessionButton from "@/components/sessions/DeleteSessionButton";
import PhotoAssignmentPanel from "@/components/sessions/PhotoAssignmentPanel";
import { formatMonthYear, formatBytes } from "@/lib/utils/folderName";
import type { FileRecord, SessionRecord } from "@/types";

export default function SessionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sessionId = params.id;

  const [session, setSession] = useState<SessionRecord | null>(null);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [view, setView] = useState<"list" | "grid">("list");
  const [listPage, setListPage] = useState(1);

  const [previewFile, setPreviewFile] = useState<FileRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch(`/api/sessions/${sessionId}/detail`)
      .then((res) => {
        if (res.status === 404) { router.push("/sessions"); return null; }
        if (!res.ok) throw new Error("Failed to load session");
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        setSession(data.session);
        setFiles(data.files);
      })
      .catch(() => toast.error("Failed to load session."))
      .finally(() => setLoading(false));
  }, [sessionId, router]);

  async function handleFileClick(file: FileRecord, url?: string) {
    // If the caller already has the presigned URL (Grid view pre-fetches it),
    // use it immediately. Otherwise fetch it now (List view path) so JPEG/JPG
    // files display a preview in the modal regardless of which view is active.
    if (url) {
      setPreviewFile(file);
      setPreviewUrl(url);
      return;
    }

    const ext = file.filename.slice(file.filename.lastIndexOf(".")).toLowerCase();
    const isPreviewable = [".jpg", ".jpeg"].includes(ext);

    if (isPreviewable) {
      try {
        const res = await fetch(
          `/api/sessions/${sessionId}/file-presign?key=${encodeURIComponent(file.r2Key)}`
        );
        const data = res.ok ? await res.json() : {};
        setPreviewFile(file);
        setPreviewUrl(data.url);
      } catch {
        setPreviewFile(file);
        setPreviewUrl(undefined);
      }
    } else {
      setPreviewFile(file);
      setPreviewUrl(undefined);
    }
  }

  function closeModal() {
    setPreviewFile(null);
    setPreviewUrl(undefined);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-[#E5E5E5] dark:bg-[#2A2A2A] rounded animate-pulse" />
        <div className="h-40 bg-[#E5E5E5] dark:bg-[#2A2A2A] rounded-[12px] animate-pulse" />
        <div className="h-64 bg-[#E5E5E5] dark:bg-[#2A2A2A] rounded-[12px] animate-pulse" />
      </div>
    );
  }

  if (!session) return null;

  const tags = session.tags ? session.tags.split(",").filter(Boolean) : [];

  return (
    <>
      <div className="space-y-8">
        {/* Back link */}
        <Link
          href="/sessions"
          className="inline-flex items-center gap-1.5 text-sm text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sessions
        </Link>

        {/* Session header */}
        <div className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-[#111111] dark:text-[#F5F5F5] font-mono">
                {session.folderName}
              </h1>
              <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
                {session.firstName} {session.lastName} ·{" "}
                {formatMonthYear(session.year, session.month)} ·{" "}
                {session.fileCount} file{session.fileCount !== 1 ? "s" : ""} ·{" "}
                {formatBytes(session.storageBytes)}
              </p>
            </div>
            <ShareLinkButton sessionId={session.id} />
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {tags.map((tag) => (
              <TagBadge key={tag} label={tag} />
            ))}
          </div>

          <TagEditorInline sessionId={session.id} initialTags={tags} />
        </div>

        {/* File area */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-medium text-[#111111] dark:text-[#F5F5F5]">
              Files ({files.length})
            </h2>
            <FileViewToggle view={view} onChange={(v) => { setView(v); setListPage(1); }} />
          </div>

          {view === "list" ? (
            <FileList
              files={files}
              onFileClick={(file) => handleFileClick(file)}
              page={listPage}
              onPageChange={setListPage}
            />
          ) : (
            <FileGrid
              files={files}
              sessionId={session.id}
              onFileClick={handleFileClick}
            />
          )}
        </div>

        <PhotoAssignmentPanel sessionId={session.id} files={files} />

        {/* Danger zone */}
        <div className="border border-[#EF4444]/20 rounded-[12px] p-6">
          <h3 className="text-sm font-medium text-[#EF4444] mb-2">Danger Zone</h3>
          <p className="text-sm text-[#666666] dark:text-[#888888] mb-4">
            Deletes this session and all file records from the database. R2 objects are not
            removed in Phase 1.
          </p>
          <DeleteSessionButton sessionId={session.id} />
        </div>
      </div>

      {/* File preview modal — rendered outside the scrollable area */}
      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          previewUrl={previewUrl}
          onClose={closeModal}
        />
      )}
    </>
  );
}
