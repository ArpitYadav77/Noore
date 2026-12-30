// Renders still previews of every template from the real compositions.
// Usage: node scripts/build-thumbs.mjs [template-id ...]
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { register } from "tsx/esm/api";
import { getBrowser, getServeUrl, root } from "./lib/remotion.mjs";

const unregister = register();
const { templates } = await import("../src/lib/catalog.ts");
const { sampleProject } = await import("../src/lib/project.ts");
const { buildTimeline } = await import("../src/video/engine/timeline.ts");
await unregister();
const only = process.argv.slice(2);
const serveUrl = await getServeUrl(); const browser = await getBrowser();
const out = path.join(root, "public/previews"); await mkdir(out, { recursive: true });
const puppeteerInstance = await openBrowser("chrome", { ...browser });
const kinds = ["opening", "couple", "family", "events", "venue", "closing"];
try {
  for (const t of templates.filter((x) => !only.length || only.includes(x.id))) {
    const inputProps = { project: sampleProject(t.id), silent: true }; const started = Date.now();
    const composition = await selectComposition({ serveUrl, id: "Invitation", inputProps, puppeteerInstance, ...browser });
    for (const kind of kinds) {
      const scene = buildTimeline(t, inputProps.project).scenes.find((s) => s.kind === kind);
      await renderStill({ composition, serveUrl, inputProps, puppeteerInstance, ...browser, frame: scene.hold, scale: 0.5, imageFormat: "jpeg", jpegQuality: 84, output: path.join(out, `${t.id}-${kind}.jpg`) });
    }
    console.log(t.id, `${((Date.now() - started) / 1000).toFixed(1)}s`);
  }
} finally { await puppeteerInstance.close({ silent: true }); }
process.exit(0);
