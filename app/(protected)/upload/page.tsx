"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import TagSelector from "@/components/upload/TagSelector";
import UploadDropzone from "@/components/upload/UploadDropzone";
import FolderNamePreview from "@/components/upload/FolderNamePreview";
import { useUploadStore } from "@/lib/stores/uploadStore";
import { buildFolderName, buildR2Key } from "@/lib/utils/folderName";
import { getMimeType } from "@/types";

const MONTHS = [
  { value: 1, label: "January" }, { value: 2, label: "February" },
  { value: 3, label: "March" }, { value: 4, label: "April" },
  { value: 5, label: "May" }, { value: 6, label: "June" },
  { value: 7, label: "July" }, { value: 8, label: "August" },
  { value: 9, label: "September" }, { value: 10, label: "October" },
  { value: 11, label: "November" }, { value: 12, label: "December" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

export default function UploadPage() {
  const router = useRouter();
  const addJobs = useUploadStore((s) => s.addJobs);

  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [year, setYear] = useState(CURRENT_YEAR);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [tags, setTags] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const folderName = buildFolderName(lastName, firstName, year, month, tags);
  const canSubmit = lastName.trim() && firstName.trim() && files.length > 0 && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);

    try {
      const filesMeta = files.map((f) => ({
        filename: f.name,
        sizeBytes: f.size,
        r2Key: buildR2Key(folderName, f.name),
      }));

      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lastName: lastName.trim(), firstName: firstName.trim(), year, month, tags, files: filesMeta }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message ?? "Failed to create session");
      }

      const { sessionId } = await res.json();

      addJobs(
        files.map((file) => ({
          id: uuidv4(),
          sessionId,
          filename: file.name,
          r2Key: buildR2Key(folderName, file.name),
          contentType: getMimeType(file.name),
          file,
        }))
      );

      toast.success(`Session created: ${folderName}`);
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed. Try again.");
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full bg-white dark:bg-[#0F0F0F] border border-[#D4D4D4] dark:border-[#2A2A2A] rounded-[8px] px-4 py-3 text-sm text-[#111111] dark:text-[#F5F5F5] placeholder-[#666666] dark:placeholder-[#888888] focus:outline-none focus:border-[#F59E0B] transition-colors";
  const labelClass = "block text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-2";

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111] dark:text-[#F5F5F5]">Upload New Session</h1>
        <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
          {/* {COPY: upload page subtitle, 1 brief utilitarian sentence} */}
          Fill in the session details to generate the archive folder name.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Last Name</label>
            <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputClass} placeholder="Reyes" disabled={submitting} />
          </div>
          <div>
            <label className={labelClass}>First Name</label>
            <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputClass} placeholder="Maria" disabled={submitting} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Month</label>
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className={inputClass} disabled={submitting}>
              {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Year</label>
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={inputClass} disabled={submitting}>
              {YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Event Tags</label>
          <TagSelector selectedTags={tags} onChange={setTags} disabled={submitting} />
        </div>

        <FolderNamePreview lastName={lastName} firstName={firstName} year={year} month={month} tags={tags} />

        <div>
          <label className={labelClass}>Files</label>
          <UploadDropzone onFilesSelected={setFiles} disabled={submitting} />
          {files.length > 0 && (
            <p className="mt-2 text-xs text-[#666666] dark:text-[#888888]">
              {files.length} file{files.length !== 1 ? "s" : ""} selected ·{" "}
              {(files.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(1)} MB total
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-50 disabled:cursor-not-allowed text-[#0F0F0F] font-semibold rounded-[8px] px-6 py-3 text-sm transition-colors"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Starting upload…" : "Start Upload"}
        </button>
      </form>
    </div>
  );
}
