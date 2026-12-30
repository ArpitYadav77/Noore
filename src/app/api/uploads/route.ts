import { ensureOwner, handle, HttpError, rateLimit } from "@/lib/server/http";
import { MAX_UPLOAD, saveUpload } from "@/lib/server/uploads";

export const POST = (req: Request) => handle(async () => {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD + 10_000) throw new HttpError(413, "That photo is too large. Please choose one under 8 MB.");
  rateLimit(`upload:${await ensureOwner()}`, 30, 10 * 60_000);
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No photo was received.");
  if (file.size > MAX_UPLOAD) throw new HttpError(413, "That photo is too large. Please choose one under 8 MB.");
  const url = await saveUpload(Buffer.from(await file.arrayBuffer()));
  if (!url) throw new HttpError(415, "Please choose a JPG, PNG or WebP photo.");
  return Response.json({ url }, { status: 201 });
});
