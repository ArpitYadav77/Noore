"use client";
import { Check, Download, ImagePlus, LoaderCircle, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { designs, H, W } from "@/lib/biodata/designs";
import { drawBiodata, toImages, toPdf } from "@/lib/biodata/draw";
import { clearBiodata, HINTS, INVOCATIONS, isBlank, loadBiodata, newBiodata, newRow, sampleBiodata, saveBiodata, setLanguage, type Biodata, type Row } from "@/lib/biodata/model";
import { shrinkPhoto } from "@/lib/photo";
import { Choice, TextField } from "../studio/fields";

/** Draws a biodata into the page, always finishing with the newest version. */
function Sheet({ data, scale, label, onPages }: { data: Biodata; scale: number; label: string; onPages?: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null); const turn = useRef(0);
  useEffect(() => { const mine = ++turn.current; const t = setTimeout(() => { void drawBiodata(data, scale).then((pages) => { if (mine !== turn.current || !box.current) return; pages.forEach((c) => { c.className = "block h-auto w-full rounded-md shadow-card"; }); box.current.replaceChildren(...pages); onPages?.(pages.length); }); }, 60); return () => clearTimeout(t); }, [data, scale, onPages]);
  return <div ref={box} role="img" aria-label={label} aria-hidden={!label} className="grid gap-4"><div className="w-full rounded-md bg-cream" style={{ aspectRatio: `${W}/${H}` }} /></div>;
}
const save = (blob: Blob, name: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30_000); };
const Head = ({ children }: { children: React.ReactNode }) => <h2 className="text-[28px] leading-tight text-burgundy">{children}</h2>;

export function BiodataStudio() {
  const [data, setData] = useState<Biodata | null>(null); const [saved, setSaved] = useState(true); const [busy, setBusy] = useState<"" | "pdf" | "image" | "photo">(""); const [error, setError] = useState(""); const [done, setDone] = useState(""); const [pages, setPages] = useState(1); const [sure, setSure] = useState(false);
  useEffect(() => setData(loadBiodata() ?? newBiodata()), []);
  useEffect(() => { if (!data) return; const t = setTimeout(() => setSaved(isBlank(data) && !data.photo ? true : saveBiodata(data)), 400); return () => clearTimeout(t); }, [data]);
  const blank = !data || isBlank(data); const shown = useMemo(() => (data && blank ? { ...sampleBiodata(data.designId), photo: data.photo, photoFocus: data.photoFocus, invocation: data.invocation, lang: "en" as const } : data), [data, blank]); const localised = useMemo(() => (shown && data && blank ? setLanguage(shown, data.lang) : shown), [shown, data, blank]);
  if (!data || !localised) return <p role="status" className="py-24 text-center text-stone">Opening your biodata</p>;
  const set = (c: Partial<Biodata>) => setData((d) => ({ ...d!, ...c }));
  const rows = (sid: string, f: (r: Row[]) => Row[]) => setData((d) => ({ ...d!, sections: d!.sections.map((s) => (s.id === sid ? { ...s, rows: f(s.rows) } : s)) }));
  const make = async (kind: "pdf" | "image") => { setBusy(kind); setError(""); setDone(""); try { const name = `${data.name.trim().normalize("NFKD").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "marriage"}-biodata`; if (kind === "pdf") save(await toPdf(data), `${name}.pdf`); else (await toImages(data)).forEach((b, i, all) => save(b, `${name}${all.length > 1 ? `-${i + 1}` : ""}.jpg`)); setDone(kind === "pdf" ? "Your PDF is in your downloads." : "Your image is in your downloads."); } catch (e) { setError((e as Error).message); } finally { setBusy(""); } };
  const photo = async (f?: File) => { if (!f) return; setBusy("photo"); setError(""); try { const b = await shrinkPhoto(f, 900); const url = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => no(new Error("That photo could not be opened.")); r.readAsDataURL(b); }); set({ photo: url }); } catch (e) { setError((e as Error).message); } finally { setBusy(""); } };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-16">
      <div className="order-2 space-y-12 lg:order-1">
        <section><Head>Choose a design</Head><div role="group" aria-label="Design" className="-mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0">{designs.map((d) => <DesignButton key={d.id} id={d.id} name={d.name} on={data.designId === d.id} pick={() => set({ designId: d.id })} />)}</div></section>
        <section className="space-y-6"><Head>The person</Head>
          <TextField label="Full name" value={data.name} max={80} onChange={(name) => set({ name })} placeholder="Ananya Sharma" />
          <div><span className="mb-1.5 block font-medium">Photograph</span><div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {data.photo && <img src={data.photo} alt="" className="h-24 w-20 rounded-lg object-cover" />}
            <label className="btn-quiet min-h-11 has-focus-visible:outline-2 has-focus-visible:outline-burgundy">{busy === "photo" ? <LoaderCircle size={17} className="animate-spin" /> : <ImagePlus size={17} />}{data.photo ? "Replace photo" : "Add a photo"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void photo(e.target.files?.[0]); e.target.value = ""; }} /></label>
            {data.photo && <button type="button" className="link min-h-11 px-2" onClick={() => set({ photo: undefined })}>Remove</button>}</div>
            {data.photo && <label className="mt-3 block text-[15px] text-stone">Move the photo up or down<input type="range" min={0} max={100} value={data.photoFocus} onChange={(e) => set({ photoFocus: Number(e.target.value) })} className="h-11 w-full accent-burgundy" /></label>}</div>
          <div><TextField label="Opening line" hint="Leave it empty if you prefer none." value={data.invocation} max={60} onChange={(invocation) => set({ invocation })} /><div className="mt-2 flex flex-wrap gap-2">{INVOCATIONS.map((v) => <button key={v} type="button" aria-pressed={data.invocation === v} onClick={() => set({ invocation: v })} className="min-h-11 rounded-full border border-sand bg-white px-4 hover:border-gold aria-pressed:border-burgundy aria-pressed:text-burgundy">{v}</button>)}</div></div>
          <Choice cols={2} label="Labels in" value={data.lang} options={[{ id: "en", name: "English" }, { id: "hi", name: "हिन्दी" }]} onChange={(l) => setData((d) => setLanguage(d!, l))} />
        </section>
        {data.sections.map((s) => <section key={s.id}>
          <Head>{s.title}</Head><p className="mt-1 text-[16px] text-stone">Empty lines are left out.</p>
          <ul className="mt-4 space-y-2.5">{s.rows.map((r) => <li key={r.id} className="grid grid-cols-[1fr_44px] items-center gap-x-2 gap-y-1 sm:grid-cols-[180px_1fr_44px]">
            <input aria-label="Label" value={r.label} maxLength={60} placeholder="Label" onChange={(e) => rows(s.id, (x) => x.map((q) => (q.id === r.id ? { ...q, label: e.target.value } : q)))} className="col-span-2 min-w-0 rounded-md border border-transparent bg-transparent px-2 py-1.5 font-medium hover:border-sand focus:border-burgundy focus:bg-white sm:col-span-1" />
            <input aria-label={r.label || "Value"} value={r.value} maxLength={400} placeholder={HINTS[r.key ?? ""] ?? ""} onChange={(e) => rows(s.id, (x) => x.map((q) => (q.id === r.id ? { ...q, value: e.target.value } : q)))} className="field min-w-0" />
            <button type="button" aria-label={`Remove ${r.label || "line"}`} onClick={() => rows(s.id, (x) => x.filter((q) => q.id !== r.id))} className="grid size-11 place-items-center rounded-full text-stone hover:bg-cream hover:text-burgundy"><X size={18} /></button></li>)}</ul>
          <button type="button" className="mt-3 inline-flex min-h-11 items-center gap-2 text-burgundy hover:underline" onClick={() => rows(s.id, (x) => (x.length < 40 ? [...x, newRow()] : x))}><Plus size={18} /> Add your own line</button></section>)}
        <section className="border-t border-sand pt-6">{sure ? <div className="flex flex-wrap items-center gap-3"><p>Clear everything you have typed?</p><button type="button" className="btn-primary min-h-11" onClick={() => { clearBiodata(); setData(newBiodata()); setSure(false); }}>Clear it</button><button type="button" className="btn-quiet min-h-11" onClick={() => setSure(false)}>Keep it</button></div> : <button type="button" className="inline-flex min-h-11 items-center gap-2 text-stone hover:text-burgundy" onClick={() => setSure(true)}><Trash2 size={17} /> Start again</button>}</section>
      </div>
      <div className="order-1 lg:order-2"><div className="mx-auto max-w-[480px] lg:sticky lg:top-[92px]">
        <div className="lg:max-h-[calc(100dvh-250px)] lg:overflow-y-auto"><div className="mx-auto lg:max-w-[min(100%,calc((100dvh-250px)*0.707))]"><Sheet data={localised} scale={1} label={blank ? "Sample biodata" : `Biodata of ${data.name || "you"}`} onPages={setPages} /></div></div>
        <div className="mt-5 flex flex-wrap gap-3"><button type="button" className="btn-primary flex-1" disabled={blank || !!busy} onClick={() => void make("pdf")}>{busy === "pdf" ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />} Download PDF</button><button type="button" className="btn-quiet flex-1" disabled={blank || !!busy} onClick={() => void make("image")}>{busy === "image" ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />} Download image</button></div>
        <p role="status" className="mt-3 text-[15px] text-stone">{error ? <span className="text-[#a3201f]">{error}</span> : done ? <span className="flex items-center gap-1.5 text-burgundy"><Check size={17} /> {done}</span> : blank ? "This is a sample. Start typing to make it yours." : !saved ? "This browser is not saving your work. Download it before you leave." : `${pages > 1 ? `${pages} pages. ` : ""}Free, with no watermark. Your details stay in this browser and are never sent to us.`}</p>
        {done && <p className="mt-2 text-[16px]">When the match is made, <Link className="link" href="/templates">choose the wedding invitation</Link>.</p>}
      </div></div>
    </div>
  );
}
function DesignButton({ id, name, on, pick }: { id: string; name: string; on: boolean; pick: () => void }) {
  const sample = useMemo(() => sampleBiodata(id), [id]);
  return <button type="button" aria-pressed={on} onClick={pick} className="group w-[96px] shrink-0 snap-start text-left sm:w-auto"><span className="block overflow-hidden rounded-md ring-offset-2 ring-offset-ivory transition-shadow group-hover:ring-2 group-hover:ring-gold group-aria-pressed:ring-2 group-aria-pressed:ring-burgundy"><Sheet data={sample} scale={0.22} label="" /></span><span className="mt-2 block text-[16px]">{name}</span></button>;
}
