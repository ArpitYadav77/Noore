import "server-only";
import { readFile, rm } from "node:fs/promises";
import { env } from "../server/env";
import { getSupabase } from "../server/supabase";
import { videoPath } from "./job-store";

/** Where finished videos live. */
export interface MediaStorage {
  /** Takes a finished local file and returns the URL that serves it. */
  publish(renderId: string): Promise<string>;
  remove(renderId: string): Promise<void>;
}
const local: MediaStorage = {
  publish: async (id) => `/api/renders/${id}/file`,
  remove: async (id) => rm(videoPath(id), { force: true }),
};
const supabase: MediaStorage = {
  async publish(id) {
    const bucket = getSupabase()!.storage.from(env.supabase!.bucket);
    const { error } = await bucket.upload(`${id}.mp4`, await readFile(videoPath(id)), { contentType: "video/mp4", upsert: true });
    if (error) throw new Error(`Upload to storage failed: ${error.message}`);
    await rm(videoPath(id), { force: true });
    return bucket.getPublicUrl(`${id}.mp4`).data.publicUrl;
  },
  async remove(id) { await getSupabase()!.storage.from(env.supabase!.bucket).remove([`${id}.mp4`]); await local.remove(id); },
};
export const mediaStorage = (): MediaStorage => (env.supabase ? supabase : local);
