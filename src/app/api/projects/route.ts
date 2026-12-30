import { getOwner, handle, HttpError } from "@/lib/server/http";
import { getSupabase } from "@/lib/server/supabase";

/** Cloud project library. Only used when NEXT_PUBLIC_PROJECT_STORE=supabase. */
export const GET = () => handle(async () => {
  const db = getSupabase(); if (!db) throw new HttpError(501, "Cloud projects are not configured.");
  const owner = await getOwner(); if (!owner) return Response.json([]);
  const { data, error } = await db.from("projects").select("data").eq("owner_id", owner).order("updated_at", { ascending: false }).limit(200);
  if (error) throw error;
  return Response.json(data.map((r) => r.data));
});
