"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getTemplate } from "@/lib/catalog";
import { PRICES, rupees } from "@/lib/pricing";
import { sampleProject } from "@/lib/project";
import { LivePreview } from "../player/LivePreview";
import { PaletteDots } from "./PaletteDots";

const NAMES = { opening: "Opening", couple: "The couple", portrait: "Your photograph (optional)", family: "Families", events: "Wedding events", venue: "Date and venue", closing: "Closing" };
export function TemplateHero({ id }: { id: string }) {
  const t = getTemplate(id)!; const [palette, setPalette] = useState(t.palettes[0].id);
  const project = useMemo(() => { const p = sampleProject(id); return { ...p, design: { ...p.design, paletteId: palette } }; }, [id, palette]);
  const can = ["Names, families and message", "Up to 8 events, in any order", "Colour palette", "Lettering", "Background", t.supports.photo && "Photographs", t.supports.align && "Text alignment", t.supports.particles && "Particle effects", "Music and volume", "English, Hindi or both"].filter(Boolean) as string[];
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.050fr)] lg:gap-20">
      <div className="rounded-2xl bg-cream px-5 py-8 sm:py-12"><LivePreview templateId={id} project={project} mode="full" priority sizes="380px" className="mx-auto max-w-[380px] [&_.relative.overflow-hidden]:rounded-[10px] [&_.relative.overflow-hidden]:shadow-lift" /></div>
      <div className="lg:pt-6">
        <h1 className="text-[44px] leading-[1.080] text-burgundy sm:text-[58px]">{t.name}</h1>
        <p className="mt-2 font-display text-[23px] text-bronze">{t.tagline}</p>
        <p className="mt-6 max-w-[58ch] text-[18px] text-stone">{t.description}</p>
        <p className="mt-6 flex flex-wrap items-baseline gap-x-3"><span className="font-display text-[36px] leading-none text-burgundy">{rupees(PRICES.lifetime)}</span><span className="text-stone">once, for this and <Link className="link" href="/checkout?plan=pass">every other design, for life</Link>. Designing is free.</span></p>
        <fieldset className="mt-8"><legend className="mb-3 font-medium">Try it in your colours</legend><PaletteDots palettes={t.palettes} value={palette} onChange={setPalette} /></fieldset>
        <div className="mt-8 flex flex-wrap gap-3"><Link href={`/studio/new?template=${id}&palette=${palette}`} className="btn-primary">Start Customising</Link><Link href="/templates" className="btn-quiet">All designs</Link></div>
        <dl className="mt-10 divide-y divide-sand border-y border-sand">
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]"><dt className="font-medium">Movement</dt><dd className="text-stone">{t.motion}</dd></div>
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]"><dt className="font-medium">Format</dt><dd className="text-stone">MP4 video, vertical 9:16, 30 frames a second. Full quality at 1080 × 1920 or a lighter 720 × 1280.</dd></div>
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]"><dt className="font-medium">Scenes</dt><dd className="text-stone">{t.scenes.map((s) => NAMES[s.kind]).join(", ")}</dd></div>
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]"><dt className="font-medium">You can change</dt><dd className="text-stone">{can.join(", ")}</dd></div>
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]"><dt className="font-medium">Good for</dt><dd className="flex flex-wrap gap-x-4 items-center sm:-my-2.5">{t.categories.map((c) => <Link key={c} className="link inline-flex min-h-11 items-center" href={`/templates?category=${c}`}>{c}</Link>)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
