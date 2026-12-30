import "server-only";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../server/env";
import { videoPath } from "./job-store";
import { mediaStorage } from "./storage";
import { RENDER_CRF, RENDER_SCALE, type RenderProvider } from "./types";

type WorkerMessage = { type: "progress"; status: "preparing" | "rendering" | "encoding"; progress: number; message: string } | { type: "done"; width: number; height: number; durationSeconds: number } | { type: "error"; message: string };
const running = new Map<string, ChildProcess>();

/** Renders in a separate Node process, so the website stays responsive and a crash cannot take it down. */
export const localProvider: RenderProvider = {
  name: "local",
  async start(job, project, update) {
    const out = videoPath(job.id); const part = out.replace(/\.mp4$/, ".part.mp4"); const input = out.replace(/\.mp4$/, ".input.json");
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(input, JSON.stringify({ project, output: part, scale: RENDER_SCALE[job.settings.quality], crf: RENDER_CRF[job.settings.quality], concurrency: env.renderConcurrency }));
    const worker = path.join(/* turbopackIgnore: true */ process.cwd(), "scripts", "render-worker.mjs");
    const child = spawn(process.execPath, [worker, input], { stdio: ["ignore", "ignore", "pipe", "ipc"], windowsHide: true });
    running.set(job.id, child);
    let stderr = ""; let result: Extract<WorkerMessage, { type: "done" }> | null = null; let problem = "";
    child.stderr!.on("data", (d) => { stderr = (stderr + d).slice(-4000); });
    try {
      await new Promise<void>((resolve, reject) => {
        child.on("message", (m: WorkerMessage) => {
          if (m.type === "progress") void update({ status: m.status, progress: m.progress, message: m.message });
          else if (m.type === "done") result = m; else problem = m.message;
        });
        child.on("error", reject);
        child.on("exit", () => (result ? resolve() : reject(new Error(problem || stderr.trim().split("\n").slice(-3).join(" ") || "The video renderer stopped unexpectedly."))));
      });
      const { rename } = await import("node:fs/promises");
      await rename(part, out);
      const bytes = (await stat(out)).size; const url = await mediaStorage().publish(job.id); const done = result!;
      await update({ status: "completed", progress: 1, message: "Your invitation is ready", media: { url, bytes, width: (done as { width: number }).width, height: (done as { height: number }).height, durationSeconds: (done as { durationSeconds: number }).durationSeconds } });
    } finally { running.delete(job.id); await Promise.all([rm(part, { force: true }), rm(input, { force: true })]).catch(() => {}); }
  },
  async cancel(job) {
    const child = running.get(job.id);
    if (!child) return;
    // Ask nicely first so the worker can close its browser, then insist.
    if (child.connected) child.send({ type: "cancel" });
    const timer = setTimeout(() => child.kill(), 8000);
    child.once("exit", () => clearTimeout(timer));
  },
};
