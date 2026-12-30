import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

export interface ContactMessage { name: string; email: string; phone?: string; message: string; at: string; emailed?: boolean }
const file = () => path.join(env.dataDir, "messages.jsonl");
export async function saveMessage(m: ContactMessage) { await mkdir(env.dataDir, { recursive: true }); await appendFile(file(), JSON.stringify(m) + "\n"); }
export async function listMessages(): Promise<ContactMessage[]> {
  const text = await readFile(file(), "utf8").catch(() => "");
  return text.split("\n").flatMap((l) => { try { return l ? [JSON.parse(l) as ContactMessage] : []; } catch { return []; } }).reverse().slice(0, 200);
}
