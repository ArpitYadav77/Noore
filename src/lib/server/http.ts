import "server-only";
import { cookies } from "next/headers";

const COOKIE = "studio_owner";
/** Anonymous owner id. Lets one visitor manage only their own renders and cloud projects until accounts exist. */
export async function getOwner(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  return v && /^[0-9a-f-]{36}$/.test(v) ? v : null;
}
export async function ensureOwner(): Promise<string> {
  const existing = await getOwner();
  if (existing) return existing;
  const id = crypto.randomUUID();
  (await cookies()).set(COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return id;
}
export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Reads a JSON body without buffering more than the limit. */
export async function readJson(req: Request, limit = 200_000): Promise<unknown> {
  if (Number(req.headers.get("content-length") ?? 0) > limit) throw new HttpError(413, "That request is too large.");
  const text = await req.text();
  if (text.length > limit) throw new HttpError(413, "That request is too large.");
  try { return JSON.parse(text); } catch { throw new HttpError(400, "The request could not be read."); }
}
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try { return await fn(); } catch (e) {
    if (e instanceof HttpError) return fail(e.status, e.message);
    console.error(e);
    return fail(500, "Something went wrong on our side. Please try again.");
  }
}

const hits = new Map<string, number[]>();
/** Small in-memory limiter. Put a shared limiter in front when running more than one server. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now(); const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new HttpError(429, "Too many requests. Please wait a moment and try again.");
  list.push(now); hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
}
