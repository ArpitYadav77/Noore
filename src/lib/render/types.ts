import type { ExportSettings, RenderJob, WeddingProject } from "../types";

/** A job as stored on the server. ownerId and external are never sent to the browser. */
export interface StoredJob extends RenderJob {
  ownerId: string;
  project: WeddingProject;
  external?: Record<string, string>;
}
export interface RenderUpdate { status?: RenderJob["status"]; progress?: number; message?: string; error?: string; media?: RenderJob["media"]; external?: Record<string, string> }

/**
 * Anything that can turn a job into an MP4. The API routes and the frontend only know about
 * RenderJob, so a new provider never requires a frontend change.
 */
export interface RenderProvider {
  readonly name: RenderJob["provider"];
  /** Starts work and returns quickly. Progress arrives through update() or poll(). */
  start(job: StoredJob, project: WeddingProject, update: (u: RenderUpdate) => Promise<void>): Promise<void>;
  /** For remote providers that must be asked for progress. */
  poll?(job: StoredJob): Promise<RenderUpdate>;
  cancel(job: StoredJob): Promise<void>;
}
export const RENDER_SCALE: Record<ExportSettings["quality"], number> = { full: 1, light: 2 / 3 };
export const RENDER_CRF: Record<ExportSettings["quality"], number> = { full: 19, light: 25 };
export const isFinished = (s: RenderJob["status"]) => s === "completed" || s === "failed" || s === "cancelled";
