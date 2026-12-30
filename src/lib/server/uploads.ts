import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";
import { UPLOAD_URL } from "../project";

const dir = () => path.join(env.dataDir, "uploads");
export const MAX_UPLOAD = 8 * 1024 * 1024;
export const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Trusts the bytes, not the file name or the declared type. */
function sniff(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length < 16) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}
export async function saveUpload(bytes: Buffer): Promise<string | null> {
  const ext = sniff(bytes);
  if (!ext) return null;
  await mkdir(dir(), { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await writeFile(path.join(dir(), name), bytes);
  return `/api/uploads/${name}`;
}
export async function readUpload(name: string): Promise<{ bytes: Buffer; type: string } | null> {
  const match = UPLOAD_URL.exec(`/api/uploads/${name}`);
  if (!match) return null;
  try { return { bytes: await readFile(path.join(dir(), match[1])), type: MIME[match[1].split(".")[1]] }; } catch { return null; }
}
/** Photos are embedded in the render input, so the renderer never needs network access to this server. */
export async function inlineUpload(url: string | undefined): Promise<string | undefined> {
  const match = url ? UPLOAD_URL.exec(url) : null;
  const file = match ? await readUpload(match[1]) : null;
  return file ? `data:${file.type};base64,${file.bytes.toString("base64")}` : undefined;
}
