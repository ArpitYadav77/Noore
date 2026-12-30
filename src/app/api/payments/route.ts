import { z } from "zod";
import { ensureOwner, handle, HttpError, rateLimit, readJson } from "@/lib/server/http";
import { openPass } from "@/lib/server/payments";

export const POST = (req: Request) => handle(async () => {
  if (!z.object({ plan: z.literal("pass") }).safeParse(await readJson(req, 2_000)).success) throw new HttpError(400, "Please reload the page and try again.");
  const owner = await ensureOwner(); rateLimit(`pay:${owner}`, 60, 10 * 60_000);
  return Response.json(await openPass(owner));
});
