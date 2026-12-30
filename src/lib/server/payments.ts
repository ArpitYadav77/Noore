import "server-only";
import { randomInt } from "node:crypto";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import { getTemplate } from "../catalog";
import { PRICES } from "../pricing";
import type { PaymentAccess, PaymentKind, PaymentView } from "../types";
import { env } from "./env";
import { HttpError } from "./http";

/**
 * Manual UPI payments. A personal UPI QR cannot tell a website that money arrived, so nothing here guesses:
 * the customer sends the UPI reference and only the owner, after checking their UPI app, can mark it as paid.
 * The only thing on sale is a lifetime pass for every design. It can be opened on other devices with its code and the buyer's mobile number.
 * Single invitations were sold before. Those payments are still confirmed and honoured, for any design of that invitation.
 */
export interface Payment {
  id: string; ref: string; kind?: PaymentKind; /** Other browsers where this pass was restored. */ devices?: string[]; ownerId: string; projectId: string; templateId: string; title: string; amount: number;
  status: "awaiting" | "checking" | "paid" | "rejected";
  utr?: string; name?: string; phone?: string; createdAt: string; submittedAt?: string; decidedAt?: string;
}
// One in-memory copy, written through to disk. Move to a database table when running several servers.
const g = globalThis as typeof globalThis & { __payments?: Promise<Map<string, Payment>> };
const dir = () => path.join(env.dataDir, "payments");
const all = () => (g.__payments ??= (async () => {
  const files = (await readdir(dir()).catch(() => [] as string[])).filter((f) => f.endsWith(".json"));
  const list = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir(), f), "utf8")) as Payment));
  return new Map(list.map((p) => [p.id, p]));
})());
async function save(p: Payment) {
  await mkdir(dir(), { recursive: true });
  const file = path.join(dir(), `${p.id}.json`); const tmp = `${file}.${randomInt(1e6)}.tmp`;
  await writeFile(tmp, JSON.stringify(p)); await rename(tmp, file);
  (await all()).set(p.id, p);
}
const forProject = async (ownerId: string, projectId: string) => [...(await all()).values()].filter((p) => p.kind !== "pass" && p.ownerId === ownerId && p.projectId === projectId);
const passesOf = async (ownerId: string) => [...(await all()).values()].filter((p) => p.kind === "pass" && (p.ownerId === ownerId || p.devices?.includes(ownerId))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
/** The visitor's lifetime pass, if they have paid for one. */
export async function paidPass(ownerId: string | null): Promise<{ ref: string } | null> { const p = ownerId ? (await passesOf(ownerId)).find((x) => x.status === "paid") : undefined; return p ? { ref: p.ref } : null; }

export async function accessFor(ownerId: string, projectId: string): Promise<PaymentAccess> {
  const passes = await passesOf(ownerId);
  if (passes.some((p) => p.status === "paid")) return { due: 0, state: "paid", pass: true };
  const list = [...passes, ...(await forProject(ownerId, projectId))]; const has = (status: Payment["status"]) => list.some((p) => p.status === status);
  if (has("paid")) return { due: 0, state: "paid" };
  return { due: PRICES.lifetime, state: has("checking") ? "checking" : has("rejected") ? "rejected" : "unpaid" };
}
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
async function view(p: Payment): Promise<PaymentView> {
  const uri = `upi://pay?pa=${encodeURIComponent(env.upi.id).replace("%40", "@")}&pn=${encodeURIComponent(env.upi.name)}&am=${p.amount}.00&cu=INR&tn=${encodeURIComponent(`Noore ${p.ref}`)}`;
  return { id: p.id, kind: p.kind ?? "single", ref: p.ref, amount: p.amount, status: p.status, title: p.title, design: p.kind === "pass" ? "Every design" : getTemplate(p.templateId)?.name ?? p.templateId, utr: p.utr, upiId: env.upi.id, payee: env.upi.name, uri, qr: await QRCode.toDataURL(uri, { width: 640, margin: 2, errorCorrectionLevel: "M" }) };
}
const fresh = (ownerId: string) => ({ id: crypto.randomUUID(), ref: `NR-${Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`, ownerId, status: "awaiting" as const, createdAt: new Date().toISOString() });
/** The amount always comes from the server, never from the browser. */
export async function openPass(ownerId: string): Promise<PaymentView> {
  if (!env.upi.id) throw new HttpError(503, "Payments are not set up yet. Please write to us.");
  const mine = await passesOf(ownerId); if (mine.some((p) => p.status === "paid")) throw new HttpError(409, "You already have lifetime access.");
  const open = mine.find((p) => p.ownerId === ownerId); if (open?.status === "checking") return view(open);
  const next: Payment = { ...(open ?? fresh(ownerId)), kind: "pass", projectId: "", templateId: "all", title: "Lifetime access", amount: PRICES.lifetime };
  await save(next); return view(next);
}
const digits = (s: string) => s.replace(/\D/g, "").slice(-10);
const MAX_DEVICES = 5;
export async function restorePass(ownerId: string, code: string, phone: string) {
  const ref = `NR-${code.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^NR/, "")}`;
  const p = [...(await all()).values()].find((x) => x.kind === "pass" && x.status === "paid" && x.ref === ref && digits(x.phone ?? "") === digits(phone));
  if (!p) throw new HttpError(404, "We could not find a confirmed pass with that code and mobile number.");
  if (p.ownerId === ownerId || p.devices?.includes(ownerId)) return;
  if ((p.devices?.length ?? 0) >= MAX_DEVICES) throw new HttpError(409, "This pass is already open on several devices. Please write to us and we will help.");
  await save({ ...p, devices: [...(p.devices ?? []), ownerId] });
}
const mine = async (ownerId: string | null, id: string) => { const p = (await all()).get(id); if (!p || p.ownerId !== ownerId) throw new HttpError(404, "We could not find that payment."); return p; };
export const getPayment = async (ownerId: string | null, id: string) => view(await mine(ownerId, id));
export async function claimPayment(ownerId: string | null, id: string, details: { utr: string; name: string; phone: string }): Promise<{ payment: Payment; view: PaymentView }> {
  const p = await mine(ownerId, id);
  if (p.status === "checking" || p.status === "paid") return { payment: p, view: await view(p) };
  if ([...(await all()).values()].some((o) => o.id !== id && o.utr === details.utr && o.status !== "rejected")) throw new HttpError(409, "That UPI reference has already been used. Please check the number in your UPI app.");
  const next: Payment = { ...p, ...details, status: "checking", submittedAt: new Date().toISOString() };
  await save(next);
  return { payment: next, view: await view(next) };
}
export const listPayments = async () => [...(await all()).values()].filter((p) => p.status !== "awaiting").sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
export async function decidePayment(id: string, status: "paid" | "rejected"): Promise<Payment> {
  const p = (await all()).get(id);
  if (!p || p.status === "awaiting") throw new HttpError(404, "We could not find that payment.");
  const next: Payment = { ...p, status, decidedAt: new Date().toISOString() };
  await save(next);
  return next;
}
