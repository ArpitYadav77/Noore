import { z } from "zod";
import { handle, HttpError, readJson } from "@/lib/server/http";
import { listMessages } from "@/lib/server/messages";
import { requireSiteOwner } from "@/lib/server/owner";
import { decidePayment, listPayments } from "@/lib/server/payments";

export const GET = () => handle(async () => { await requireSiteOwner(); return Response.json({ payments: (await listPayments()).map(({ ownerId: _o, devices: _d, ...p }) => p), messages: await listMessages() }, { headers: { "Cache-Control": "no-store" } }); });
export const POST = (req: Request) => handle(async () => {
  await requireSiteOwner();
  const parsed = z.object({ id: z.uuid(), status: z.enum(["paid", "rejected"]) }).safeParse(await readJson(req, 2_000));
  if (!parsed.success) throw new HttpError(400, "That request could not be read.");
  await decidePayment(parsed.data.id, parsed.data.status); return new Response(null, { status: 204 });
});
