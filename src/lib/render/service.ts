import "server-only";
import { exportIssues, projectTitle } from "../project";
import type { ExportSettings, RenderJob, WeddingProject } from "../types";
import { env } from "../server/env";
import { HttpError } from "../server/http";
import { accessFor } from "../server/payments";
import { inlineUpload } from "../server/uploads";
import { jobStore } from "./job-store";
import { lambdaProvider } from "./lambda-provider";
import { localProvider } from "./local-provider";
import { mediaStorage } from "./storage";
import { isFinished, type RenderProvider, type RenderUpdate, type StoredJob } from "./types";

/**
 * Central rendering service: renderVideo(), getRenderStatus(), cancelRender(), retryRender().
 * Local renders run one at a time from a queue. Lambda renders start immediately.
 */
interface State { queue: string[]; active: Set<string>; live: Map<string, StoredJob>; recovered?: Promise<void> }
// Survives hot reload in development, where modules are evaluated more than once.
const g = globalThis as typeof globalThis & { __renderState?: State };
const state: State = (g.__renderState ??= { queue: [], active: new Set(), live: new Map() });
const providerFor = (name: RenderJob["provider"]): RenderProvider => (name === "lambda" ? lambdaProvider : localProvider);

/** Jobs that were running when the server stopped cannot continue, so they become retryable failures. */
const recover = () => (state.recovered ??= (async () => {
  for (const j of await jobStore.all()) if (!isFinished(j.status) && j.provider === "local" && !state.live.has(j.id)) await jobStore.save({ ...j, status: "failed", message: "Rendering stopped", error: "The server restarted while this video was rendering. Please try again.", updatedAt: new Date().toISOString() });
})());

const load = async (id: string) => state.live.get(id) ?? (await jobStore.get(id));
const publicJob = async ({ ownerId, project: _p, external: _e, ...job }: StoredJob): Promise<RenderJob> => {
  if (job.status === "completed" && job.media) { const access = await accessFor(ownerId, job.projectId); return { ...job, access, media: access.state === "paid" ? job.media : { ...job.media, url: "" } }; }
  const ahead = state.queue.indexOf(job.id);
  return job.status === "queued" && ahead >= 0 ? { ...job, message: ahead + state.active.size === 0 ? "Starting" : `Waiting for ${ahead + state.active.size} other ${ahead + state.active.size === 1 ? "video" : "videos"}` } : job;
};

async function update(job: StoredJob, u: RenderUpdate) {
  if (isFinished(job.status)) return; // A cancelled job must not be revived by a late progress message.
  const phase = u.status && u.status !== job.status;
  Object.assign(job, u, { progress: Math.max(job.progress, u.progress ?? 0), updatedAt: new Date().toISOString() });
  if (phase || u.external || isFinished(job.status)) await jobStore.save(job);
}

function pump() {
  if (state.active.size > 0) return;
  const id = state.queue.shift(); const job = id ? state.live.get(id) : undefined;
  if (!job) { if (id) pump(); return; }
  state.active.add(job.id);
  void run(job).finally(() => { state.active.delete(job.id); state.live.delete(job.id); pump(); });
}
/** Technical details go to the server log. Customers get something they can act on. */
const FAILURE = (e: unknown) => process.env.NODE_ENV === "production" ? "Something interrupted the render. Your invitation is safe. Please try again, or choose the light version if it happens twice." : e instanceof Error ? e.message.slice(0, 400) : "Unknown error";
async function run(job: StoredJob) {
  try {
    await update(job, { status: "preparing", progress: 0.01, message: "Setting the scene" });
    const p = structuredClone(job.project);
    p.couple.photo = await inlineUpload(p.couple.photo); p.design.backgroundPhoto = await inlineUpload(p.design.backgroundPhoto);
    await providerFor(job.provider).start(job, p, (u) => update(job, u));
  } catch (e) {
    console.error(`Render ${job.id} failed`, e);
    await update(job, { status: "failed", message: "Rendering stopped", error: FAILURE(e) });
  }
}
async function submit(job: StoredJob) {
  await jobStore.save(job); state.live.set(job.id, job);
  if (job.provider === "lambda") void run(job).finally(() => state.live.delete(job.id));
  else { state.queue.push(job.id); pump(); }
  return publicJob(job);
}
const assertCapacity = (ownerId: string) => {
  const mine = [...state.live.values()].filter((j) => j.ownerId === ownerId && !isFinished(j.status)).length;
  if (mine >= env.maxActivePerOwner) throw new HttpError(429, "You already have videos rendering. Please wait for one to finish.");
  if (state.queue.length >= env.maxQueue) throw new HttpError(503, "We are rendering a lot of invitations right now. Please try again in a few minutes.");
};

export async function renderVideo(ownerId: string, project: WeddingProject, settings: ExportSettings): Promise<RenderJob> {
  await recover();
  const issue = exportIssues(project)[0];
  if (issue) throw new HttpError(422, issue.message);
  assertCapacity(ownerId);
  const now = new Date().toISOString();
  return submit({ id: crypto.randomUUID(), projectId: project.id, templateId: project.templateId, title: projectTitle(project), provider: env.renderProvider, status: "queued", progress: 0, message: "In the queue", attempt: 1, settings, createdAt: now, updatedAt: now, ownerId, project });
}
export async function getRenderStatus(id: string): Promise<RenderJob | null> {
  await recover();
  const job = await load(id);
  if (!job) return null;
  const provider = providerFor(job.provider);
  if (!isFinished(job.status) && provider.poll && job.external) await update(job, await provider.poll(job));
  return publicJob(job);
}
const owned = async (ownerId: string | null, id: string) => {
  const job = await load(id);
  if (!job || job.ownerId !== ownerId) throw new HttpError(404, "We could not find that video.");
  return job;
};
export const getOwnedJob = async (ownerId: string | null, id: string): Promise<RenderJob> => publicJob(await owned(ownerId, id));
export async function cancelRender(ownerId: string | null, id: string): Promise<RenderJob> {
  const job = await owned(ownerId, id);
  if (isFinished(job.status)) return publicJob(job);
  state.queue = state.queue.filter((q) => q !== id);
  await update(job, { status: "cancelled", message: "Rendering cancelled" });
  await providerFor(job.provider).cancel(job);
  if (!state.active.has(id)) state.live.delete(id);
  return publicJob(job);
}
export async function retryRender(ownerId: string | null, id: string): Promise<RenderJob> {
  await recover();
  const job = await owned(ownerId, id);
  if (job.status !== "failed" && job.status !== "cancelled") throw new HttpError(409, "Only a failed or cancelled video can be retried.");
  if (state.active.has(id)) throw new HttpError(409, "The previous attempt is still stopping. Please try again in a few seconds.");
  assertCapacity(job.ownerId);
  return submit({ ...job, status: "queued", progress: 0, message: "In the queue", error: undefined, media: undefined, external: undefined, attempt: job.attempt + 1, updatedAt: new Date().toISOString() });
}
export async function deleteRender(ownerId: string | null, id: string): Promise<void> {
  const job = await owned(ownerId, id);
  if (!isFinished(job.status)) await cancelRender(ownerId, id);
  if (job.media) await mediaStorage().remove(id);
  await jobStore.remove(id);
}
