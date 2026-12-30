import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { videoPath } from "@/lib/render/job-store";
import { getRenderStatus } from "@/lib/render/service";
import { fail, handle } from "@/lib/server/http";

/** Streams a finished MP4. Supports range requests, which phones need for playback. Add ?download=1 to save it. */
export const GET = (req: Request, { params }: { params: Promise<{ id: string }> }) => handle(async () => {
  const { id } = await params; const job = await getRenderStatus(id);
  if (job?.status !== "completed" || !job.media) return fail(404, "This video is not ready yet.");
  if (job.access?.state !== "paid") return fail(402, "Please complete the payment to download this video.");
  if (!job.media.url.startsWith("/")) return Response.redirect(job.media.url, 302);
  const file = videoPath(job.id); const info = await stat(file).catch(() => null);
  if (!info) return fail(410, "This video has been removed. Please render it again.");
  const name = `${job.title.normalize("NFKD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "wedding"}-invitation.mp4`;
  const headers: Record<string, string> = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": `${new URL(req.url).searchParams.has("download") ? "attachment" : "inline"}; filename="${name}"` };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  let start = 0, end = info.size - 1, status = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); } else start = Math.max(0, info.size - Number(m[2]));
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    status = 206; headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
  }
  headers["Content-Length"] = String(end - start + 1);
  return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, { status, headers });
});
