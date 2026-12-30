import "server-only";
import { buildTimeline, FPS } from "../../video/engine/timeline";
import { getTemplate } from "../catalog";
import { env } from "../server/env";
import { RENDER_CRF, RENDER_SCALE, type RenderProvider, type StoredJob } from "./types";

type Region = Parameters<(typeof import("@remotion/lambda-client"))["renderMediaOnLambda"]>[0]["region"];
const target = (job: StoredJob) => {
  if (!job.external) throw new Error("This render has no Lambda reference.");
  return { renderId: job.external.renderId, bucketName: job.external.bucketName, functionName: env.lambda.functionName, region: env.lambda.region as Region };
};

/** Renders on AWS with Remotion Lambda. Select it with RENDER_PROVIDER=lambda. Setup steps are in the README. */
export const lambdaProvider: RenderProvider = {
  name: "lambda",
  async start(job, project, update) {
    if (!env.lambda.functionName || !env.lambda.serveUrl) throw new Error("Remotion Lambda is not configured. Set REMOTION_LAMBDA_FUNCTION and REMOTION_LAMBDA_SERVE_URL.");
    const { renderMediaOnLambda } = await import("@remotion/lambda-client");
    const { renderId, bucketName } = await renderMediaOnLambda({
      region: env.lambda.region as Region, functionName: env.lambda.functionName, serveUrl: env.lambda.serveUrl, composition: "Invitation",
      inputProps: { project }, codec: "h264", colorSpace: "bt709", scale: RENDER_SCALE[job.settings.quality], crf: RENDER_CRF[job.settings.quality], enableCancellation: true,
      privacy: "public", downloadBehavior: { type: "download", fileName: "wedding-invitation.mp4" }, isProduction: process.env.NODE_ENV === "production",
      licenseKey: process.env.REMOTION_LICENSE_KEY || null,
    });
    await update({ status: "rendering", progress: 0.02, message: "Rendering in the cloud", external: { renderId, bucketName } });
  },
  async poll(job) {
    if (!job.external) return {};
    const { getRenderProgress } = await import("@remotion/lambda-client");
    const p = await getRenderProgress(target(job));
    if (p.fatalErrorEncountered) return { status: "failed", error: p.errors[0]?.message ?? "The cloud render failed.", message: "Rendering stopped" };
    if (p.done && p.outputFile) {
      const s = RENDER_SCALE[job.settings.quality];
      return { status: "completed", progress: 1, message: "Your invitation is ready", media: { url: p.outputFile, bytes: p.outputSizeInBytes ?? 0, width: Math.round(1080 * s), height: Math.round(1920 * s), durationSeconds: buildTimeline(getTemplate(job.templateId)!, job.project).durationInFrames / FPS } };
    }
    return { status: p.overallProgress > 0.9 ? "encoding" : "rendering", progress: p.overallProgress, message: "Rendering in the cloud" };
  },
  async cancel(job) {
    if (!job.external) return;
    const { cancelRenderOnLambda } = await import("@remotion/lambda-client");
    await cancelRenderOnLambda(target(job));
  },
};
