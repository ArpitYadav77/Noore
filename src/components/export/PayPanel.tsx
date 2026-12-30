"use client";
import { Check, CircleAlert, Clock, Copy, Download } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { rupees } from "@/lib/pricing";
import { api } from "@/lib/render-client";
import type { PaymentView } from "@/lib/types";

const input = "field";
export function PassCode({ code }: { code: string }) { return <p className="mt-5 rounded-xl border border-gold bg-white p-4">Your pass code is <strong className="tracking-wide">{code}</strong>. Keep it safe. With your mobile number, it opens your pass on another phone or browser.</p>; }
/** Shows the UPI code and collects the reference. Only the owner can mark a payment as received. */
export function PayPanel({ projectId }: { projectId?: string }) {
  const back = projectId ? `/export/${projectId}` : "/checkout?plan=pass";
  const [pay, setPay] = useState<PaymentView | null>(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false); const [touch, setTouch] = useState(false);
  useEffect(() => { setTouch(matchMedia("(pointer: coarse)").matches); let live = true; api<PaymentView>("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "pass" }) }).then((p) => live && setPay(p), (e: Error & { status?: number }) => { if (!live) return; if (e.status === 409) location.replace(back); else setError(e.message); }); return () => { live = false; }; }, [back]);
  const id = pay?.id; const checking = pay?.status === "checking";
  useEffect(() => { if (!id || !checking) return; const t = setInterval(() => { api<PaymentView>(`/api/payments/${id}`).then(setPay, () => {}); }, 6000); return () => clearInterval(t); }, [id, checking]);
  async function claim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    try { setPay(await api<PaymentView>(`/api/payments/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) })); } catch (x) { setError((x as Error).message); } finally { setBusy(false); }
  }
  if (!pay) return error ? <p role="alert" className="mt-8 rounded-xl bg-[#fbeae4] p-5">{error}</p> : <p role="status" className="py-16 text-center text-stone">Preparing your payment</p>;
  if (pay.status === "paid") return <div role="status" className="mt-8 rounded-2xl bg-cream p-7"><p className="flex items-center gap-2 font-display text-[28px] text-burgundy"><Check /> Payment received</p><p className="mt-2 text-stone">{pay.kind === "pass" ? "Every design is now open for you." : "Thank you. Your video is ready to download."}</p>{pay.kind === "pass" && <PassCode code={pay.ref} />}<Link href={projectId ? `/export/${projectId}` : "/templates"} className="btn-primary mt-6">{projectId ? <><Download size={18} /> Get my video</> : "Choose a design"}</Link></div>;
  if (checking) return <div role="status" className="mt-8 rounded-2xl bg-cream p-7"><p className="flex items-center gap-2 font-display text-[28px] leading-tight text-burgundy"><Clock className="shrink-0" /> We are checking your payment</p><p className="mt-3 text-stone">Every payment is confirmed by a person, so this can take a little while. Your download opens here and in My creations once it is confirmed. You can close this page.</p><dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1"><dt className="text-stone">Order</dt><dd>{pay.ref}</dd><dt className="text-stone">Amount</dt><dd>{rupees(pay.amount)}</dd><dt className="text-stone">UPI reference</dt><dd>{pay.utr}</dd></dl><Link href="/my-creations" className="btn-quiet mt-6">Go to My creations</Link></div>;
  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[300px_1fr] md:gap-12">
      <div className="rounded-2xl border border-sand bg-white p-5 text-center">
        <p className="font-display text-[40px] leading-none text-burgundy">{rupees(pay.amount)}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pay.qr} width={260} height={260} alt={`UPI QR code to pay ${rupees(pay.amount)} to ${pay.payee}`} className="mx-auto mt-3" />
        <p className="mt-1 font-medium">{pay.payee}</p>
        <button type="button" className="mx-auto mt-1 flex min-h-11 items-center gap-2 text-[16px] text-burgundy underline decoration-gold underline-offset-4" onClick={() => void navigator.clipboard.writeText(pay.upiId).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); }, () => {})} aria-label={`Copy UPI ID ${pay.upiId}`}>{pay.upiId} {copied ? <Check size={16} /> : <Copy size={16} />}</button>
        {touch && <div className="mt-2 grid gap-2"><a href={pay.uri} className="btn-primary">Open a UPI app</a><a href={pay.qr} download={`noore-${pay.ref}.png`} className="btn-quiet">Save the QR code</a><p className="text-[15px] text-stone">If your app declines the button, save the code and scan it from your gallery.</p></div>}
      </div>
      <div>
        {pay.status === "rejected" && <p role="alert" className="mb-6 flex gap-2 rounded-xl bg-[#fbeae4] p-4"><CircleAlert size={20} className="mt-0.5 shrink-0" /> We could not find a payment with reference {pay.utr}. If you have paid, check the number and send it again. You do not need to pay twice.</p>}
        <ol className="list-decimal space-y-1.5 pl-5 text-stone"><li>Scan the code with any UPI app. The amount is already filled in.</li><li>Check that the name is {pay.payee}, then pay.</li><li>Copy the 12 digit UPI reference (UTR) from your app into this form.</li></ol>
        <form onSubmit={claim} className="mt-6 space-y-4">
          <label className="block"><span className="mb-1.5 block font-medium">12 digit UPI reference</span><input name="utr" required inputMode="numeric" autoComplete="off" pattern="\s*(\d\s*){12}" title="The 12 digit number shown in your UPI app after paying" maxLength={20} className={input} /></label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block font-medium">Your name</span><input name="name" required maxLength={80} autoComplete="name" className={input} /></label><label className="block"><span className="mb-1.5 block font-medium">Mobile number</span><input name="phone" type="tel" required maxLength={20} autoComplete="tel" className={input} /></label></div>
          {error && <p role="alert" className="text-[#a3201f]">{error}</p>}
          <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy ? "Sending" : "I have paid"}</button>
          <p className="text-[15px] text-stone">Order {pay.ref}. We use your number only if there is a problem with this payment.</p>
        </form>
      </div>
    </div>
  );
}
