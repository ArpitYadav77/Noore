"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { sampleProject } from "@/lib/project";
import { PRICES, rupees } from "@/lib/pricing";
import type { Template } from "@/lib/types";
import { cover, LazyPlayer } from "../player/LivePreview";
import { Tilt } from "./Tilt";

export function TemplateCard({ template: t, onPreview, priority }: { template: Template; onPreview?: (t: Template) => void; priority?: boolean }) {
  const [play, setPlay] = useState(false); const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const enter = () => { if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) timer.current = setTimeout(() => setPlay(true), 260); };
  const leave = () => { clearTimeout(timer.current); setPlay(false); };
  const label = t.isNew ? "New" : t.featured ? "Featured" : null;
  return (
    <article className="group flex flex-col" onPointerEnter={enter} onPointerLeave={leave}>
      <Tilt><div className="relative aspect-[9/16] overflow-hidden rounded-[10px] bg-cream shadow-card transition-shadow duration-300 group-hover:shadow-lift">
        <Image src={cover(t.id)} alt={`${t.name} invitation design`} fill priority={priority} sizes="(min-width: 1280px) 290px, (min-width: 1024px) 30vw, 46vw" className="object-cover" />
        {play && <div className="absolute inset-0"><LazyPlayer project={sampleProject(t.id)} mode="ambient" /></div>}
        {label && <span className="absolute left-3 top-3 rounded-full bg-ivory px-3 py-1 text-[14px] leading-snug text-burgundy shadow-sm">{label}</span>}
        <Link href={`/templates/${t.id}`} className="absolute inset-0" aria-label={`${t.name}: see details`} tabIndex={-1} />
      </div></Tilt>
      <h3 className="mt-1.5 text-[21px] leading-tight text-burgundy sm:text-[23px]"><Link href={`/templates/${t.id}`} className="block py-2.5 hover:underline decoration-gold underline-offset-4">{t.name}</Link></h3>
      <p className="-mt-1.5 text-[15px] leading-snug text-stone sm:text-[16px]">{t.tagline}</p>
      <p className="mt-2 text-[17px] font-medium text-burgundy">{rupees(PRICES.lifetime)} <span className="font-normal text-stone">for every design</span></p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Link href={`/studio/new?template=${t.id}`} className="btn-primary min-h-11 flex-1 px-4">Customise</Link>
        {onPreview && <button type="button" onClick={() => onPreview(t)} className="btn-quiet min-h-11 flex-1 px-4" aria-label={`Preview ${t.name}`}>Preview</button>}
      </div>
    </article>
  );
}
