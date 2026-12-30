"use client";
import { normaliseProject } from "../project";
import type { WeddingProject } from "../types";

/** Where invitations are saved. The screens only use this interface. */
export interface ProjectRepository {
  list(): Promise<WeddingProject[]>;
  get(id: string): Promise<WeddingProject | null>;
  save(project: WeddingProject): Promise<void>;
  remove(id: string): Promise<void>;
}
const KEY = "noore.projects.v1"; const OLD_KEY = "shaadistudio.projects.v1";
type Shelf = Record<string, unknown>;
const read = (): Shelf => { try { return JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? "{}") as Shelf; } catch { return {}; } };
const write = (s: Shelf) => localStorage.setItem(KEY, JSON.stringify(s));
const byRecent = (a: WeddingProject, b: WeddingProject) => b.updatedAt.localeCompare(a.updatedAt);

export const localProjects: ProjectRepository = {
  list: async () => Object.values(read()).map(normaliseProject).filter((p): p is WeddingProject => !!p).sort(byRecent),
  get: async (id) => normaliseProject(read()[id]),
  save: async (p) => write({ ...read(), [p.id]: p }),
  remove: async (id) => { const s = read(); delete s[id]; write(s); },
};
const call = async (path: string, init?: RequestInit) => {
  const res = await fetch(path, init);
  if (!res.ok && res.status !== 404) throw new Error((await res.json().catch(() => null))?.error ?? "Your invitations could not be reached.");
  return res;
};
/** Supabase, reached through our own API so no database key is ever in the browser. */
export const cloudProjects: ProjectRepository = {
  list: async () => ((await (await call("/api/projects")).json()) as unknown[]).map(normaliseProject).filter((p): p is WeddingProject => !!p).sort(byRecent),
  get: async (id) => { const res = await call(`/api/projects/${id}`); return res.ok ? normaliseProject(await res.json()) : null; },
  save: async (p) => { await call(`/api/projects/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p), keepalive: true }); },
  remove: async (id) => { await call(`/api/projects/${id}`, { method: "DELETE" }); },
};
export const projects: ProjectRepository = process.env.NEXT_PUBLIC_PROJECT_STORE === "supabase" ? cloudProjects : localProjects;
