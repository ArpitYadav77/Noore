"use client";
import { Monitor, Smartphone, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { sampleProject } from "@/lib/project";
import type { Template } from "@/lib/types";
import { cover, LazyPlayer } from "../player/LivePreview";

/** Preview on a phone, or as it looks when someone opens it on a laptop or television. */
export function PreviewDialog({ template: t, onClose }: { template: Template; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null); const [view, setView] = useState<"phone" | "wide">("phone"); const project = useMemo(() => sampleProject(t.id), [t.id]);
  useEffect(() => { const d = ref.current!; d.showModal(); document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; d.close(); }; }, []);
  const tab = "flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] text-ivory/75 transition-colors hover:text-ivory aria-pressed:bg-ivory aria-pressed:text-burgundy";
  return (
    <dialog ref={ref} onCancel={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={`${t.name} preview`} className="on-dark m-auto max-h-[calc(100dvh-16px)] w-[min(1080px,calc(100vw-16px))] max-w-none overflow-auto rounded-2xl bg-burgundy-deep p-4 text-ivory sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="hidden truncate text-[24px] sm:block">{t.name}</h2>
        <div className="flex rounded-full bg-black/25 p-1" role="group" aria-label="Preview size"><button type="button" className={tab} aria-pressed={view === "phone"} onClick={() => setView("phone")}><Smartphone size={18} /> Phone</button><button type="button" className={tab} aria-pressed={view === "wide"} onClick={() => setView("wide")}><Monitor size={18} /> Desktop</button></div>
        <button type="button" onClick={onClose} aria-label="Close preview" className="grid size-11 place-items-center rounded-full hover:bg-white/10"><X /></button>
      </div>
      <div className={`relative mx-auto mt-4 overflow-hidden rounded-xl ${view === "wide" ? "w-full bg-black py-4" : "w-fit"}`}>
        {view === "wide" && <Image src={cover(t.id)} alt="" fill sizes="600px" className="scale-125 object-cover opacity-50 blur-2xl" />}
        <div className="relative mx-auto" style={{ width: `min(calc((100dvh - ${view === "wide" ? 290 : 262}px) * 0.5625), calc(100vw - 64px))` }}><LazyPlayer project={project} tone="dark" /></div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3"><Link href={`/studio/new?template=${t.id}`} className="btn-gold">Customise this design</Link><Link href={`/templates/${t.id}`} className="btn border border-ivory/30 hover:bg-white/10">See details</Link></div>
    </dialog>
  );
}
