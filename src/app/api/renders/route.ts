import { z } from "zod";
import { projectSchema } from "@/lib/project";
import { renderVideo } from "@/lib/render/service";
import { ensureOwner, handle, HttpError, rateLimit, readJson } from "@/lib/server/http";
import type { WeddingProject } from "@/lib/types";

const body = z.object({ project: projectSchema, settings: z.object({ quality: z.enum(["full", "light"]) }) });
export const POST = (req: Request) => handle(async () => {
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, "Some invitation details could not be read. Please check them and try again.");
  const owner = await ensureOwner(); rateLimit(`render:${owner}`, 12, 10 * 60_000);
  return Response.json(await renderVideo(owner, parsed.data.project as WeddingProject, parsed.data.settings), { status: 202 });
});
