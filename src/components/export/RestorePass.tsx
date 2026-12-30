"use client";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/render-client";

/** Opens a pass bought on another phone or browser. */
export function RestorePass() {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setBusy(true); setError(""); try { await api<void>("/api/payments/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) }); location.reload(); } catch (x) { setError((x as Error).message); setBusy(false); } };
  return <details className="mt-12 border-t border-sand pt-4"><summary className="min-h-11 py-2 font-medium text-burgundy">I already have a pass</summary><form onSubmit={submit} className="mt-3 grid max-w-[560px] gap-4 sm:grid-cols-2"><label><span className="mb-1.5 block font-medium">Pass code</span><input name="code" required minLength={6} maxLength={12} placeholder="NR-ABC234" autoComplete="off" className="field uppercase placeholder:normal-case" /></label><label><span className="mb-1.5 block font-medium">Mobile number</span><input name="phone" type="tel" required minLength={10} maxLength={20} autoComplete="tel" className="field" /></label>{error && <p role="alert" className="text-[#a3201f] sm:col-span-2">{error}</p>}<div><button className="btn-quiet" disabled={busy}>{busy ? "Checking" : "Open my pass"}</button></div></form></details>;
}
