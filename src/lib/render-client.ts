"use client";
import type { ExportSettings, RenderJob, WeddingProject } from "./types";

export const isDone = (j: RenderJob) => j.status === "completed" || j.status === "failed" || j.status === "cancelled";
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init).catch(() => { throw new Error("We could not reach the studio. Please check your connection."); });
  if (!res.ok) throw Object.assign(new Error((await res.json().catch(() => null))?.error ?? "Something went wrong. Please try again."), { status: res.status });
  return (res.status === 204 ? undefined : await res.json()) as T;
}
export const renders = {
  start: (project: WeddingProject, settings: ExportSettings) => api<RenderJob>("/api/renders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ project, settings }) }),
  get: (id: string) => api<RenderJob>(`/api/renders/${id}`), cancel: (id: string) => api<RenderJob>(`/api/renders/${id}/cancel`, { method: "POST" }),
  retry: (id: string) => api<RenderJob>(`/api/renders/${id}/retry`, { method: "POST" }), remove: (id: string) => api<void>(`/api/renders/${id}`, { method: "DELETE" }),
};
/** A link other people can open, or null when this site is only running on a private address. */
export function publicLink(job: RenderJob): string | null {
  const host = location.hostname; const isPrivate = host === "localhost" || host.endsWith(".local") || host === "[::1]" || /^(127|10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(host);
  if (!isPrivate) return `${location.origin}/i/${job.id}`;
  return job.media && /^https:/.test(job.media.url) ? job.media.url : null;
}
/** Finished and paid for, so the file can be shown and downloaded. */
export const isUnlocked = (j: RenderJob | null | undefined): boolean => j?.status === "completed" && !!j.media && j.access?.state === "paid";
export const downloadUrl = (job: RenderJob) => (job.media!.url.startsWith("/") ? `${job.media!.url}?download=1` : job.media!.url);
