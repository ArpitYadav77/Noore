// Runs one render in its own process and reports to the parent over IPC. Started by src/lib/render/local-provider.ts.
import { readFile } from "node:fs/promises";
import { makeCancelSignal, renderMedia, selectComposition } from "@remotion/renderer";
import { getBrowser, getServeUrl } from "./lib/remotion.mjs";

const send = (m) => new Promise((resolve) => (process.send ? process.send(m, () => resolve()) : (console.log(m), resolve())));
const { cancel, cancelSignal } = makeCancelSignal();
let cancelled = false;
process.on("message", (m) => { if (m?.type === "cancel") { cancelled = true; cancel(); setTimeout(() => process.exit(1), 4000).unref(); } });
process.on("disconnect", () => { cancelled = true; cancel(); setTimeout(() => process.exit(1), 4000).unref(); }); // The website stopped.

try {
  const { project, output, scale, crf, concurrency } = JSON.parse(await readFile(process.argv[2], "utf8"));
  const serveUrl = await getServeUrl((p) => void send({ type: "progress", status: "preparing", progress: 0.01 + (p / 100) * 0.05, message: "Preparing the studio" }));
  const browser = await getBrowser();
  if (cancelled) process.exit(1);
  const inputProps = { project };
  const composition = await selectComposition({ serveUrl, id: "Invitation", inputProps, ...browser });
  let last = 0;
  await renderMedia({
    composition, serveUrl, inputProps, ...browser, codec: "h264", outputLocation: output, scale, crf, concurrency, cancelSignal,
    x264Preset: "fast", pixelFormat: "yuv420p", colorSpace: "bt709", audioCodec: "aac", imageFormat: "jpeg", jpegQuality: 90, timeoutInMilliseconds: 60000, logLevel: "error",
    licenseKey: process.env.REMOTION_LICENSE_KEY || null, isProduction: process.env.NODE_ENV === "production",
    onProgress: ({ progress, renderedFrames, stitchStage }) => {
      const now = Date.now(); if (now - last < 400) return; last = now;
      const finishing = renderedFrames >= composition.durationInFrames;
      void send({ type: "progress", status: finishing ? "encoding" : "rendering", progress: 0.06 + progress * 0.93, message: finishing ? (stitchStage === "muxing" ? "Adding the music" : "Finishing your film") : `Painting frame ${renderedFrames} of ${composition.durationInFrames}` });
    },
  });
  await send({ type: "done", width: Math.round(composition.width * scale), height: Math.round(composition.height * scale), durationSeconds: composition.durationInFrames / composition.fps });
  process.exit(0);
} catch (e) {
  await send({ type: "error", message: String(e?.message ?? e).split("\n")[0] });
  process.exit(1);
}
