"use client";
import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle"); const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("sending"); setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error); setState("sent");
    } catch (x) { setState("idle"); setError((x instanceof Error && x.message) || "Your message could not be sent. Please check your connection and try again."); }
  }
  if (state === "sent") return <div role="status" className="rounded-2xl bg-cream p-8"><p className="font-display text-[28px] text-burgundy">Your message is with us</p><p className="mt-2 text-stone">We will reply to the email address you gave.</p></div>;
  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block"><span className="mb-1.5 block font-medium">Your name</span><input name="name" required maxLength={80} autoComplete="name" className="field" /></label>
      <label className="block"><span className="mb-1.5 block font-medium">Email</span><input name="email" type="email" required maxLength={120} autoComplete="email" className="field" /></label>
      <label className="block"><span className="mb-1.5 block font-medium">Phone or WhatsApp <span className="font-normal text-stone">(optional)</span></span><input name="phone" type="tel" maxLength={20} autoComplete="tel" className="field" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="block"><span className="mb-1.5 block font-medium">Message</span><textarea name="message" required minLength={5} maxLength={2000} rows={6} className="field" /></label>
      {error && <p role="alert" className="text-[#a3201f]">{error}</p>}
      <button className="btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send message"}</button>
    </form>
  );
}
