"use client";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { uploadPhoto } from "@/lib/photo";

export function Field({ label, hint, warning, children }: { label: string; hint?: ReactNode; warning?: string; children: (p: { id: string; "aria-describedby"?: string }) => ReactNode }) {
  const id = useId(); const note = warning || hint;
  return <div><label htmlFor={id} className="mb-1.5 block font-medium leading-snug">{label}</label>{children({ id, "aria-describedby": note ? `${id}-n` : undefined })}{note && <p id={`${id}-n`} className={`mt-1.5 text-[15px] leading-snug ${warning ? "text-[#8f4a08]" : "text-stone"}`}>{note}</p>}</div>;
}
export function TextField({ label, value, onChange, max, hint, warning, multiline, name, ...rest }: { label: string; value: string; onChange: (v: string) => void; max: number; hint?: string; warning?: string; multiline?: boolean; name?: string; placeholder?: string; inputMode?: "tel" | "text"; onFocus?: () => void }) {
  const left = max - [...value].length; const near = left <= Math.min(12, max * 0.2);
  const props = { value, maxLength: max, className: "field", "data-field": name, onChange: (e: { target: { value: string } }) => onChange(e.target.value), autoComplete: "off", ...rest };
  return <Field label={label} warning={warning} hint={near && value ? (left ? `${left} characters left` : "That is the longest this can be") : hint}>{(p) => (multiline ? <textarea rows={4} {...p} {...props} /> : <input type="text" {...p} {...props} />)}</Field>;
}
export function Choice<T extends string>({ label, value, options, onChange, cols = 3 }: { label: string; value: T; options: { id: T; name: string; note?: string }[]; onChange: (v: T) => void; cols?: 2 | 3 }) {
  return <fieldset><legend className="mb-2 font-medium">{label}</legend><div className={`grid gap-2 ${cols === 2 ? "grid-cols-2" : "grid-cols-3"}`}>{options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)} className="min-h-12 rounded-lg border border-sand bg-white px-3 py-2 text-[16px] leading-tight transition-colors hover:border-gold aria-pressed:border-burgundy aria-pressed:bg-burgundy aria-pressed:text-ivory">{o.name}{o.note && <span className="mt-0.5 block text-[14px] opacity-75">{o.note}</span>}</button>)}</div></fieldset>;
}
export function Toggle({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex min-h-12 items-center justify-between gap-4 py-1"><span><span className="font-medium">{label}</span>{note && <span className="block text-[15px] leading-snug text-stone">{note}</span>}</span><input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" /><span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-stone/40 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-burgundy peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-burgundy" /></label>;
}
export function PhotoField({ label, hint, value, onChange }: { label: string; hint: string; value?: string; onChange: (url?: string) => void }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const id = useId();
  async function pick(file?: File) { if (!file) return; setBusy(true); setError(""); try { onChange(await uploadPhoto(file)); } catch (e) { setError(e instanceof Error ? e.message : "The photo could not be added."); } finally { setBusy(false); } }
  return (
    <div>
      <span className="mb-1.5 block font-medium">{label}</span>
      <div className="flex items-center gap-4 rounded-xl border border-dashed border-gold bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="h-24 w-20 rounded-lg object-cover" /> : <span className="grid h-24 w-20 shrink-0 place-items-center rounded-lg bg-cream text-bronze"><ImagePlus /></span>}
        <div className="min-w-0 flex-1"><p className="text-[15px] leading-snug text-stone">{hint}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2"><label htmlFor={id} className={`btn-quiet min-h-11 px-4 text-[15px] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-burgundy ${busy ? "pointer-events-none opacity-60" : ""}`}>{busy && <LoaderCircle size={16} className="animate-spin" />}{busy ? "Adding photo" : value ? "Replace" : "Choose a photo"}<input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} /></label>
            {value && <button type="button" onClick={() => onChange(undefined)} aria-label={`Remove ${label.toLowerCase()}`} className="grid size-11 place-items-center rounded-full text-stone hover:bg-cream hover:text-burgundy"><Trash2 size={18} /></button>}</div></div>
      </div>
      {error && <p role="alert" className="mt-1.5 text-[15px] text-[#a3201f]">{error}</p>}
    </div>
  );
}
