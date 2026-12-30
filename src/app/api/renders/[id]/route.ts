import { deleteRender, getRenderStatus } from "@/lib/render/service";
import { fail, getOwner, handle } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };
export const GET = (_: Request, { params }: Ctx) => handle(async () => {
  const job = await getRenderStatus((await params).id);
  return job ? Response.json(job, { headers: { "Cache-Control": "no-store" } }) : fail(404, "We could not find that video.");
});
export const DELETE = (_: Request, { params }: Ctx) => handle(async () => { await deleteRender(await getOwner(), (await params).id); return new Response(null, { status: 204 }); });
