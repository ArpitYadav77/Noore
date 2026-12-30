import "server-only";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../server/env";
import type { StoredJob } from "./types";

const dir = () => path.join(env.dataDir, "renders");
const file = (id: string) => path.join(dir(), `${id}.json`);
export const videoPath = (id: string) => path.join(dir(), `${id}.mp4`);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** One JSON file per job. Swap this file for a database table when running several servers. */
export const jobStore = {
  async get(id: string): Promise<StoredJob | null> {
    if (!UUID.test(id)) return null;
    try { return JSON.parse(await readFile(file(id), "utf8")) as StoredJob; } catch { return null; }
  },
  async save(job: StoredJob) {
    await mkdir(dir(), { recursive: true });
    const tmp = `${file(job.id)}.${crypto.randomUUID().slice(0, 6)}.tmp`;
    await writeFile(tmp, JSON.stringify(job));
    // Windows can briefly refuse a rename while another request is reading the file.
    for (let i = 0; ; i++) { try { await rename(tmp, file(job.id)); return; } catch (e) { if (i >= 6) { await rm(tmp, { force: true }); throw e; } await new Promise((r) => setTimeout(r, 15 * (i + 1))); } }
  },
  async remove(id: string) {
    if (!UUID.test(id)) return;
    await Promise.all([file(id), videoPath(id), path.join(dir(), `${id}.part.mp4`), path.join(dir(), `${id}.input.json`)].map((f) => rm(f, { force: true })));
  },
  async all(): Promise<StoredJob[]> {
    try { const ids = (await readdir(dir())).filter((f) => f.endsWith(".json") && UUID.test(f.slice(0, -5))).map((f) => f.slice(0, -5)); return (await Promise.all(ids.map((i) => this.get(i)))).filter((j): j is StoredJob => !!j); } catch { return []; }
  },
};
