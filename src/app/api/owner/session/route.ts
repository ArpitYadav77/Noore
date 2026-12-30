import { z } from "zod";
import { handle, HttpError, rateLimit, readJson } from "@/lib/server/http";
import { signInOwner, signOutOwner } from "@/lib/server/owner";

export const POST = (req: Request) => handle(async () => {
  rateLimit("owner-sign-in", 10, 10 * 60_000); // Shared by everyone, so guessing is slow from any address.
  const parsed = z.object({ passcode: z.string().min(1).max(200) }).safeParse(await readJson(req, 2_000));
  if (!parsed.success) throw new HttpError(400, "Please enter your passcode.");
  await signInOwner(parsed.data.passcode); return new Response(null, { status: 204 });
});
export const DELETE = () => handle(async () => { await signOutOwner(); return new Response(null, { status: 204 }); });
