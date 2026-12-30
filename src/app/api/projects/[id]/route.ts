import { normaliseProject, uuid } from "@/lib/project";
import { ensureOwner, fail, getOwner, handle, HttpError, readJson } from "@/lib/server/http";
import { getSupabase } from "@/lib/server/supabase";

type Ctx = { params: Promise<{ id: string }> };
const setup = async (params: Ctx["params"]) => {
  const db = getSupabase(); if (!db) throw new HttpError(501, "Cloud projects are not configured.");
  const id = uuid.safeParse((await params).id); if (!id.success) throw new HttpError(404, "Project not found.");
  return { db, id: id.data };
};
export const GET = (_: Request, { params }: Ctx) => handle(async () => {
  const { db, id } = await setup(params); const owner = await getOwner(); if (!owner) return fail(404, "Project not found.");
  const { data, error } = await db.from("projects").select("data").eq("id", id).eq("owner_id", owner).maybeSingle();
  if (error) throw error;
  return data ? Response.json(data.data) : fail(404, "Project not found.");
});
export const PUT = (req: Request, { params }: Ctx) => handle(async () => {
  const { db, id } = await setup(params); const owner = await ensureOwner(); const project = normaliseProject(await readJson(req));
  if (!project || project.id !== id) throw new HttpError(400, "That invitation could not be saved.");
  // Update only our own row, insert if there is none. A row owned by someone else makes the insert fail.
  const row = { data: project, template_id: project.templateId, updated_at: new Date().toISOString() };
  const { data, error } = await db.from("projects").update(row).eq("id", id).eq("owner_id", owner).select("id");
  if (error) throw error;
  if (!data.length) { const ins = await db.from("projects").insert({ id, owner_id: owner, ...row }); if (ins.error) throw new HttpError(409, "That invitation could not be saved."); }
  return new Response(null, { status: 204 });
});
export const DELETE = (_: Request, { params }: Ctx) => handle(async () => {
  const { db, id } = await setup(params); const owner = await getOwner(); if (!owner) return new Response(null, { status: 204 });
  const { error } = await db.from("projects").delete().eq("id", id).eq("owner_id", owner); if (error) throw error;
  return new Response(null, { status: 204 });
});
