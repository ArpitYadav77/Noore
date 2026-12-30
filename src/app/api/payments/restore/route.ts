import { z } from "zod";
import { ensureOwner, handle, HttpError, rateLimit, readJson } from "@/lib/server/http";
import { restorePass } from "@/lib/server/payments";

/** Opens a lifetime pass on another device, using the pass code and the mobile number it was bought with. */
export const POST = (req: Request) => handle(async () => {
  const parsed = z.object({ code: z.string().trim().min(6).max(12), phone: z.string().min(10).max(20) }).safeParse(await readJson(req, 2_000));
  if (!parsed.success) throw new HttpError(400, "Please enter your pass code and the mobile number you paid with.");
  const owner = await ensureOwner(); rateLimit(`restore:${owner}`, 6, 10 * 60_000); rateLimit("restore", 120, 60 * 60_000);
  await restorePass(owner, parsed.data.code, parsed.data.phone);
  return new Response(null, { status: 204 });
});
