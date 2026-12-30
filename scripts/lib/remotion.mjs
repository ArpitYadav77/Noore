// Shared by the render worker and the thumbnail builder: bundling (once per source version) and browser setup.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { cp, mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser } from "@remotion/renderer";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

async function sourceHash() {
  const h = createHash("sha256");
  for (const dir of ["src/video", "src/lib"]) {
    const files = (await readdir(path.join(root, dir), { recursive: true, withFileTypes: true })).filter((f) => f.isFile());
    for (const f of files.map((f) => path.join(f.parentPath, f.name)).sort()) h.update(path.relative(root, f)).update(await readFile(f));
  }
  h.update(await readFile(path.join(root, "package.json")));
  return h.digest("hex").slice(0, 12);
}

/** Webpack only runs when the video source has changed. Later renders reuse the finished bundle. */
export async function getServeUrl(onProgress = () => {}) {
  const base = path.join(root, ".remotion-bundle");
  const target = path.join(base, await sourceHash());
  if (existsSync(path.join(target, "ready"))) return target;
  await mkdir(base, { recursive: true });
  const temp = path.join(base, `tmp-${process.pid}`);
  await bundle({ entryPoint: path.join(root, "src/video/index.ts"), outDir: temp, publicDir: path.join(root, "public"), onProgress });
  await writeFile(path.join(temp, "ready"), "");
  try { await rename(temp, target); } catch (e) { if (!existsSync(path.join(target, "ready"))) throw e; await rm(temp, { recursive: true, force: true }); }
  for (const old of await readdir(base)) if (path.join(base, old) !== target && !old.startsWith("tmp-")) await rm(path.join(base, old), { recursive: true, force: true }).catch(() => {});
  return target;
}

/** Uses Remotion's own headless browser, or the one named in REMOTION_BROWSER_EXECUTABLE. */
export async function getBrowser() {
  const custom = process.env.REMOTION_BROWSER_EXECUTABLE;
  if (custom) return { browserExecutable: custom, chromeMode: "chrome-for-testing" };
  const status = await ensureBrowser({ logLevel: "error" });
  if (process.platform !== "win32" || !status.path || status.path.length < 250) return {};
  // Windows cannot launch programs from paths longer than 260 characters, so deep project folders get a copy in the temp folder.
  const dir = path.dirname(status.path);
  const version = createHash("sha256").update(dir).digest("hex").slice(0, 10);
  const short = path.join(os.tmpdir(), "noore-browser", version);
  const exe = path.join(short, path.basename(status.path));
  if (!existsSync(path.join(short, "ready"))) { await cp(dir, short, { recursive: true }); await writeFile(path.join(short, "ready"), ""); }
  return { browserExecutable: exe, chromeMode: "headless-shell" };
}
