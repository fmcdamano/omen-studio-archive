import { create } from "zustand";
import { type UploadJob, type UploadStatus, getMimeType } from "@/types";

interface UploadStore {
  jobs: UploadJob[];
  addJobs: (jobs: Omit<UploadJob, "progress" | "status" | "retryCount">[]) => void;
  updateJob: (id: string, patch: Partial<UploadJob>) => void;
  retryJob: (id: string) => void;
  clearCompleted: () => void;
}

export const useUploadStore = create<UploadStore>((set, get) => ({
  jobs: [],

  addJobs(newJobs) {
    const jobs: UploadJob[] = newJobs.map((j) => ({
      ...j,
      progress: 0,
      status: "queued",
      retryCount: 0,
    }));
    set((state) => ({ jobs: [...state.jobs, ...jobs] }));
    jobs.forEach((job) => startUpload(job, set, get));
  },

  updateJob(id, patch) {
    set((state) => ({
      jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    }));
  },

  retryJob(id) {
    const job = get().jobs.find((j) => j.id === id);
    if (!job) return;
    const reset: Partial<UploadJob> = { status: "queued", progress: 0, retryCount: 0 };
    set((state) => ({
      jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...reset } : j)),
    }));
    startUpload({ ...job, ...reset } as UploadJob, set, get);
  },

  clearCompleted() {
    set((state) => ({ jobs: state.jobs.filter((j) => j.status !== "done") }));
  },
}));

// ─────────────────────────────────────────────────────────────
// Upload engine — runs entirely client-side
// ─────────────────────────────────────────────────────────────

const BACKOFF_MS = [2000, 4000, 8000];

async function startUpload(
  job: UploadJob,
  set: (fn: (state: UploadStore) => Partial<UploadStore>) => void,
  get: () => UploadStore
): Promise<void> {
  const update = (patch: Partial<UploadJob>) =>
    set((state) => ({
      jobs: state.jobs.map((j) => (j.id === job.id ? { ...j, ...patch } : j)),
    }));

  update({ status: "uploading" });

  const attempt = async (retryCount: number): Promise<void> => {
    try {
      // Fetch a fresh presigned PUT URL from the server
      const presignRes = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          r2Key: job.r2Key,
          contentType: job.contentType || getMimeType(job.filename),
        }),
      });

      if (!presignRes.ok) throw new Error("Failed to get presigned URL");
      const { url } = await presignRes.json();

      // Upload via XHR so we get progress events
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            update({ progress });
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed with HTTP ${xhr.status}`));
          }
        });

        xhr.addEventListener("error", () => reject(new Error("Network error during upload")));
        xhr.addEventListener("abort", () => reject(new Error("Upload aborted")));

        xhr.open("PUT", url);
        xhr.setRequestHeader("Content-Type", job.contentType || getMimeType(job.filename));
        xhr.send(job.file);
      });

      update({ status: "done", progress: 100 });
    } catch (err) {
      if (retryCount < BACKOFF_MS.length) {
        update({ status: "retrying", retryCount: retryCount + 1 });
        await sleep(BACKOFF_MS[retryCount]);
        await attempt(retryCount + 1);
      } else {
        update({ status: "error" });
        console.error(`[upload] Job ${job.id} (${job.filename}) failed after all retries.`, err);
      }
    }
  };

  await attempt(job.retryCount);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
