"use client";
import { ArrowLeft, CalendarHeart, Check, CircleAlert, Film, Heart, Languages, LoaderCircle, MapPin, Maximize2, Music, Palette, Users, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useDeferredValue, useEffect, useRef, useState, type ComponentType } from "react";
import { getTemplate } from "@/lib/catalog";
import { useProject, type SaveState } from "@/lib/store/use-project";
import type { SceneKind } from "@/lib/types";
import { LazyPlayer } from "../player/LivePreview";
import { CoupleSection, DesignSection, EventsSection, FamilySection, LanguageSection, MusicSection, WeddingSection, type SectionProps } from "./sections";

const sections: { id: string; label: string; title: string; icon: ComponentType<{ size?: number }>; scene?: SceneKind; body: ComponentType<SectionProps> }[] = [
  { id: "couple", label: "Couple", title: "The couple", icon: Heart, scene: "couple", body: CoupleSection }, { id: "wedding", label: "Wedding", title: "Date and venue", icon: MapPin, scene: "venue", body: WeddingSection },
  { id: "family", label: "Family", title: "Families", icon: Users, scene: "family", body: FamilySection }, { id: "events", label: "Events", title: "Wedding events", icon: CalendarHeart, scene: "events", body: EventsSection },
  { id: "design", label: "Design", title: "Look and feel", icon: Palette, scene: "couple", body: DesignSection }, { id: "music", label: "Music", title: "Music", icon: Music, body: MusicSection }, { id: "language", label: "Language", title: "Language", icon: Languages, body: LanguageSection },
];
function Saved({ state, retry }: { state: SaveState; retry: () => void }) {
  if (state === "error") return <button type="button" onClick={retry} className="flex min-h-11 items-center gap-1.5 text-[15px] text-[#a3201f] underline"><CircleAlert size={16} /> Not saved. Retry</button>;
  return <span role="status" className="flex items-center gap-1.5 text-[15px] text-stone">{state === "saving" ? <><LoaderCircle size={15} className="animate-spin" /> Saving</> : <><Check size={16} className="text-[#4f6b43]" /> Saved</>}</span>;
}
export function Studio({ id, initialSection, initialField }: { id: string; initialSection?: string; initialField?: string }) {
  const { project, update, flush, saveState } = useProject(id); const router = useRouter(); const [tab, setTab] = useState(sections.find((s) => s.id === initialSection)?.id ?? "couple"); const [focus, setFocus] = useState<{ kind: SceneKind; eventId?: string; nonce: number } | null>(null); const [big, setBig] = useState(false); const panel = useRef<HTMLDivElement>(null);
  const deferred = useDeferredValue(project); const show = useCallback((kind: SceneKind, eventId?: string) => setFocus((f) => ({ kind, eventId, nonce: (f?.nonce ?? 0) + 1 })), []);
  const loaded = !!project; const field = useRef(initialField);
  useEffect(() => { if (loaded && field.current) { document.querySelector<HTMLElement>(`[data-field="${CSS.escape(field.current)}"]`)?.focus(); field.current = undefined; } }, [loaded]);
  if (project === undefined) return <div className="grid h-dvh place-items-center text-stone" role="status"><span className="flex items-center gap-3"><LoaderCircle className="animate-spin" /> Opening your invitation</span></div>;
  if (project === null) return <div className="grid min-h-dvh place-items-center px-5 text-center"><div><h1 className="text-[38px] text-burgundy">We could not find that invitation</h1><p className="mx-auto mt-3 max-w-[50ch] text-stone">Invitations are kept in the browser where they were made. Try the device you started on, or begin a new one.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link className="btn-primary" href="/templates">Choose a design</Link><Link className="btn-quiet" href="/my-creations">My creations</Link></div></div></div>;
  const current = sections.find((s) => s.id === tab)!; const Body = current.body; const name = getTemplate(project.templateId)!.name;
  const choose = (s: (typeof sections)[number]) => { setTab(s.id); panel.current?.scrollTo({ top: 0 }); if (s.scene) show(s.scene); };
  const exportVideo = async () => { await flush(); router.push(`/export/${id}`); };
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="z-20 flex h-16 shrink-0 items-center gap-2 border-b border-sand bg-ivory px-2 sm:gap-4 sm:px-4">
        <Link href="/templates" aria-label="Back to all designs" className="grid size-11 shrink-0 place-items-center rounded-full text-burgundy hover:bg-cream"><ArrowLeft size={20} /></Link>
        <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4"><h1 className="truncate text-[20px] leading-tight text-burgundy sm:text-[23px]">{name}</h1><Saved state={saveState} retry={() => void flush()} /></div>
        <button type="button" onClick={() => setBig(true)} className="btn-quiet min-h-11 px-3 sm:px-5"><Maximize2 size={17} /><span className="sr-only sm:not-sr-only">Preview</span></button>
        <button type="button" onClick={() => void exportVideo()} className="btn-primary min-h-11 px-4 sm:px-6"><Film size={18} className="hidden sm:block" /> Export<span className="hidden sm:inline -ml-1">video</span></button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col lg:w-[560px] lg:flex-none lg:flex-row lg:border-r lg:border-sand">
          <nav aria-label="Invitation sections" className="flex shrink-0 overflow-x-auto border-b border-sand bg-cream [scrollbar-width:none] lg:w-[104px] lg:flex-col lg:border-b-0 lg:border-r lg:py-3">
            {sections.map((s) => { const Icon = s.icon; return <button key={s.id} type="button" aria-current={tab === s.id ? "true" : undefined} onClick={(e) => { choose(s); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" }); }} className="flex min-h-14 shrink-0 flex-col items-center justify-center gap-1 px-3.5 text-[14px] leading-none text-stone transition-colors hover:text-burgundy aria-[current]:bg-ivory aria-[current]:text-burgundy lg:min-h-[74px] lg:text-[15px]"><Icon size={20} />{s.label}</button>; })}
          </nav>
          <div ref={panel} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-24 pt-5 lg:px-7 lg:pt-7"><h2 className="mb-5 text-[26px] leading-tight text-burgundy lg:text-[30px]">{current.title}</h2><Body project={project} update={update} show={show} /></div>
        </div>
        <section aria-label="Live preview" className="flex shrink-0 items-center justify-center bg-[#efe4d2] px-4 pb-1 pt-3 lg:min-w-0 lg:flex-1 lg:p-8 [&_.relative.overflow-hidden]:rounded-lg [&_.relative.overflow-hidden]:shadow-lift">
          <div className="w-[calc((44dvh-108px)*0.5625)] min-w-[128px] lg:w-[min(calc((100dvh-64px-64px-80px)*0.5625),100%)]">{!big && <LazyPlayer project={deferred ?? project} focus={focus} />}</div>
        </section>
      </div>
      {big && <FullPreview onClose={() => setBig(false)}><LazyPlayer project={project} tone="dark" /></FullPreview>}
    </div>
  );
}
function FullPreview({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null); useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} onCancel={onClose} aria-label="Full preview" className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-burgundy-deep text-ivory"><button type="button" onClick={onClose} aria-label="Close preview" className="absolute right-3 top-3 z-10 grid size-12 place-items-center rounded-full bg-black/40 hover:bg-black/60"><X /></button><div className="grid h-full place-items-center"><div style={{ width: "min(calc((100dvh - 110px) * 0.5625), 100vw)" }}>{children}</div></div></dialog>;
}
