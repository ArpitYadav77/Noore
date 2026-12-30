import { after } from "next/server";
import { z } from "zod";
import { getTemplate } from "@/lib/catalog";
import { rupees } from "@/lib/pricing";
import { getOwner, handle, HttpError, rateLimit, readJson } from "@/lib/server/http";
import { mailOwner } from "@/lib/server/mail";
import { claimPayment, getPayment } from "@/lib/server/payments";
import { siteUrl } from "@/lib/site";

type Ctx = { params: Promise<{ id: string }> };
const claim = z.object({ utr: z.string().transform((s) => s.replace(/\s/g, "")).pipe(z.string().regex(/^\d{12}$/)), name: z.string().trim().min(1).max(80), phone: z.string().transform((s) => s.replace(/[\s()-]/g, "")).pipe(z.string().regex(/^\+?\d{10,14}$/)) });
export const GET = (_: Request, { params }: Ctx) => handle(async () => Response.json(await getPayment(await getOwner(), (await params).id), { headers: { "Cache-Control": "no-store" } }));
/** The customer says they have paid. This only asks the owner to check: it never unlocks the video. */
export const POST = (req: Request, { params }: Ctx) => handle(async () => {
  const parsed = claim.safeParse(await readJson(req, 2_000));
  if (!parsed.success) throw new HttpError(400, "Please enter your name, a mobile number and the 12 digit UPI reference.");
  const owner = await getOwner(); rateLimit(`claim:${owner}`, 8, 10 * 60_000);
  const { payment: p, view } = await claimPayment(owner, (await params).id, parsed.data);
  after(() => mailOwner({ subject: `Payment to check: ${rupees(p.amount)} for ${p.title} (${p.ref})`, fields: { Amount: rupees(p.amount), "UPI reference": p.utr, "Order": p.ref, Customer: p.name, Mobile: p.phone, Invitation: p.title, Design: p.kind === "pass" ? "Every design (lifetime)" : getTemplate(p.templateId)?.name, "What to do": `Check your UPI app for this payment, then confirm it at ${siteUrl}/owner` } }));
  return Response.json(view);
});
