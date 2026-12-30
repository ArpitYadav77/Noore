"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getTemplate } from "@/lib/catalog";
import { rupees } from "@/lib/pricing";
import { api } from "@/lib/render-client";

interface Payment { id: string; ref: string; templateId: string; title: string; amount: number; status: "checking" | "paid" | "rejected"; utr: string; name: string; phone: string; submittedAt: string }
interface Message { name: string; email: string; phone?: string; message: string; at: string; emailed?: boolean }
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const post = (path: string, body: unknown) => api<void>(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const wa = (p: Payment) => { const n = p.phone.replace(/\D/g, ""); return `https://wa.me/${n.length === 10 ? `91${n}` : n}?text=${encodeURIComponent(p.status === "paid" ? `Hello ${p.name}, your payment for ${p.title} (${p.ref}) is confirmed. ${p.templateId === "all" ? `Every design is now open for you. Keep this pass code: ${p.ref}` : "Your invitation video is ready to download from My creations."}` : `Hello ${p.name}, this is about your payment for ${p.title} (${p.ref}).`)}`; };

export function OwnerDesk({ ready, signedIn }: { ready: boolean; signedIn: boolean }) {
  const [inside, setInside] = useState(signedIn); const [data, setData] = useState<{ payments: Payment[]; messages: Message[] } | null>(null); const [error, setError] = useState(""); const [busy, setBusy] = useState("");
  const load = useCallback(() => api<{ payments: Payment[]; messages: Message[] }>("/api/owner/payments").then((d) => { setData(d); setError(""); }, (e: Error & { status?: number }) => { if (e.status === 401) setInside(false); setError(e.message); }), []);
  useEffect(() => { if (!inside) return; void load(); const t = setInterval(() => void load(), 20000); return () => clearInterval(t); }, [inside, load]);
  const signIn = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setBusy("in"); setError(""); try { await post("/api/owner/session", Object.fromEntries(new FormData(e.currentTarget))); setInside(true); } catch (x) { setError((x as Error).message); } finally { setBusy(""); } };
  const decide = async (id: string, status: "paid" | "rejected") => { setBusy(id); try { await post("/api/owner/payments", { id, status }); await load(); } catch (x) { setError((x as Error).message); } finally { setBusy(""); } };
  if (!ready) return <><h1 className="text-[40px] text-burgundy">Owner page</h1><p className="mt-4 text-stone">Set OWNER_PASSCODE (at least 8 characters) in .env.local and restart the site.</p></>;
  if (!inside) return <form onSubmit={signIn} className="mx-auto max-w-[400px]"><h1 className="text-[40px] text-burgundy">Owner sign in</h1><label className="mt-6 block"><span className="mb-1.5 block font-medium">Passcode</span><input name="passcode" type="password" required autoComplete="current-password" className="field" /></label>{error && <p role="alert" className="mt-3 text-[#a3201f]">{error}</p>}<button className="btn-primary mt-5" disabled={busy === "in"}>Sign in</button></form>;
  const waiting = data?.payments.filter((p) => p.status === "checking") ?? []; const past = data?.payments.filter((p) => p.status !== "checking") ?? [];
  const card = (p: Payment) => <li key={p.id} className="rounded-2xl border border-sand bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-baseline justify-between gap-x-6"><p className="font-display text-[30px] text-burgundy">{rupees(p.amount)}</p><p className="text-stone">{p.ref}, {when(p.submittedAt)}</p></div>
    <p className="mt-1 [overflow-wrap:anywhere]">UPI reference <strong className="tabular-nums">{p.utr}</strong></p><p className="text-stone [overflow-wrap:anywhere]">{p.name}, {p.phone}. {p.title}, {getTemplate(p.templateId)?.name ?? "every design"}</p>
    <div className="mt-4 flex flex-wrap items-center gap-2">{p.status !== "paid" && <button type="button" className="btn-primary min-h-11" disabled={!!busy} onClick={() => void decide(p.id, "paid")}>Money received, unlock</button>}{p.status !== "rejected" && <button type="button" className="btn-quiet min-h-11" disabled={!!busy} onClick={() => void decide(p.id, "rejected")}>{p.status === "paid" ? "Undo, lock again" : "Not received"}</button>}<a className="link inline-flex min-h-11 items-center px-2" href={wa(p)} target="_blank" rel="noopener noreferrer">WhatsApp</a>{p.status !== "checking" && <span className="text-stone">{p.status === "paid" ? "Unlocked" : "Not received"}</span>}</div></li>;
  return <>
    <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-[40px] text-burgundy">Payments to check</h1><button type="button" className="link min-h-11" onClick={() => void api("/api/owner/session", { method: "DELETE" }).then(() => { setInside(false); setData(null); })}>Sign out</button></div>
    <p className="mt-2 max-w-[62ch] text-stone">Find each UPI reference in your own UPI app or bank statement and match the amount. Unlock only when the money is there.</p>
    {error && <p role="alert" className="mt-4 text-[#a3201f]">{error}</p>}
    {!data ? <p role="status" className="py-10 text-stone">Loading</p> : <>
      {waiting.length ? <ul className="mt-6 space-y-4">{waiting.map(card)}</ul> : <p className="mt-6 rounded-2xl bg-cream p-6">Nothing is waiting.</p>}
      {past.length > 0 && <details className="mt-10"><summary className="min-h-11 py-2 font-display text-[26px] text-burgundy">Earlier payments ({past.length})</summary><ul className="mt-3 space-y-4">{past.map(card)}</ul></details>}
      <h2 className="mt-14 text-[32px] text-burgundy">Messages</h2>
      {data.messages.length ? <ul className="mt-4 divide-y divide-sand border-y border-sand">{data.messages.map((m) => <li key={m.at + m.email} className="py-5"><p className="font-medium [overflow-wrap:anywhere]">{m.name}, <a className="link" href={`mailto:${m.email}`}>{m.email}</a>{m.phone && `, ${m.phone}`}</p><p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{m.message}</p><p className="mt-1 text-[15px] text-stone">{when(m.at)}, {m.emailed ? "emailed to you" : "not emailed"}</p></li>)}</ul> : <p className="mt-4 text-stone">No messages yet.</p>}
    </>}
  </>;
}
