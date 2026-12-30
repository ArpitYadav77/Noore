import { fail, handle } from "@/lib/server/http";
import { readUpload } from "@/lib/server/uploads";

export const GET = (_: Request, { params }: { params: Promise<{ name: string }> }) => handle(async () => {
  const file = await readUpload((await params).name);
  if (!file) return fail(404, "Photo not found.");
  return new Response(new Uint8Array(file.bytes), { headers: { "Content-Type": file.type, "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
});
