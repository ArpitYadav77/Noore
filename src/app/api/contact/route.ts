import { z } from "zod";
import { ensureOwner, handle, HttpError, rateLimit, readJson } from "@/lib/server/http";
import { mailOwner } from "@/lib/server/mail";
import { saveMessage } from "@/lib/server/messages";

const schema = z.object({ name: z.string().trim().min(1).max(80), email: z.email().max(120), phone: z.string().trim().max(20).regex(/^[+\d\s()-]*$/).optional(), message: z.string().trim().min(5).max(2000), website: z.string().max(200).optional() });
/** Emails the owner and keeps a copy for the owner page, so nothing is lost if the email fails. */
export const POST = (req: Request) => handle(async () => {
  const parsed = schema.safeParse(await readJson(req, 10_000));
  if (!parsed.success) throw new HttpError(400, "Please add your name, a valid email and a short message.");
  const { website, ...m } = parsed.data;
  if (website) return new Response(null, { status: 204 }); // A hidden field only bots fill in.
  rateLimit(`contact:${await ensureOwner()}`, 5, 10 * 60_000); rateLimit("contact", 60, 60 * 60_000);
  const emailed = await mailOwner({ subject: `New message from ${m.name}`, replyTo: m.email, fields: { Name: m.name, Email: m.email, Phone: m.phone, Message: m.message } });
  await saveMessage({ ...m, at: new Date().toISOString(), emailed });
  return new Response(null, { status: 204 });
});
