"use client";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { getTemplate } from "@/lib/catalog";
import { LIMITS, sampleProject } from "@/lib/project";
import type { WeddingProject } from "@/lib/types";
import { LivePreview } from "../player/LivePreview";
import { PaletteDots } from "../gallery/PaletteDots";

const options = ["floral-elegance", "peacock-paradise", "black-tie-affair"];
/** A working slice of the studio on the home page: type two names and watch the real invitation change. */
export function TryIt() {
  const [bride, setBride] = useState("Ishita"); const [groom, setGroom] = useState("Kabir"); const [id, setId] = useState(options[0]); const [palette, setPalette] = useState<string | null>(null); const [nonce, setNonce] = useState(0);
  const template = getTemplate(id)!; const paletteId = palette ?? template.palettes[0].id;
  const project = useMemo<WeddingProject>(() => { const p = sampleProject(id); return { ...p, couple: { ...p.couple, bride, groom }, design: { ...p.design, paletteId } }; }, [id, bride, groom, paletteId]);
  const deferred = useDeferredValue(project); const focus = useMemo(() => (nonce ? { kind: "couple" as const, nonce } : null), [nonce]);
  return (
    <section className="shell grid items-center gap-12 py-20 md:grid-cols-[1fr_minmax(0,340px)] lg:gap-24 lg:py-28">
      <div className="max-w-xl">
        <h2 className="text-[38px] leading-[1.120] text-burgundy sm:text-[48px]">Type two names. Watch what happens.</h2>
        <p className="mt-5 text-[18px] text-stone">This is the real invitation, not a picture of one. The studio works the same way for every detail, from the haldi timing to your grandparents’ names.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="mb-1.5 block font-medium">Bride</span><input className="field" value={bride} maxLength={LIMITS.name} onChange={(e) => { setBride(e.target.value); setNonce((n) => n + 1); }} /></label>
          <label className="block"><span className="mb-1.5 block font-medium">Groom</span><input className="field" value={groom} maxLength={LIMITS.name} onChange={(e) => { setGroom(e.target.value); setNonce((n) => n + 1); }} /></label>
        </div>
        <fieldset className="mt-6"><legend className="mb-2 font-medium">Design</legend><div className="flex flex-wrap gap-2">{options.map((o) => <button key={o} type="button" aria-pressed={o === id} onClick={() => { setId(o); setPalette(null); }} className="min-h-11 rounded-full border border-sand px-4 text-[16px] transition-colors hover:border-gold aria-pressed:border-burgundy aria-pressed:bg-burgundy aria-pressed:text-ivory">{getTemplate(o)!.name}</button>)}</div></fieldset>
        <fieldset className="mt-6"><legend className="mb-2 font-medium">Colours</legend><PaletteDots palettes={template.palettes} value={paletteId} onChange={(p) => { setPalette(p); setNonce((n) => n + 1); }} /></fieldset>
        <Link href={`/studio/new?template=${id}`} className="btn-primary mt-9">Continue in the studio</Link>
      </div>
      <div className="mx-auto w-full max-w-[340px]"><LivePreview key={id} templateId={id} project={deferred} mode="full" focus={focus} sizes="340px" className="[&_.relative.overflow-hidden]:rounded-[10px] [&_.relative.overflow-hidden]:shadow-lift" /></div>
    </section>
  );
}
