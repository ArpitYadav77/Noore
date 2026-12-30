"use client";
import { Reorder, useDragControls } from "framer-motion";
import { ArrowDown, ArrowUp, GripVertical, Pause, Play, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getTemplate, templates } from "@/lib/catalog";
import { musicTracks } from "@/lib/music";
import { EVENT_NAMES, LIMITS, newEvent, switchTemplate } from "@/lib/project";
import type { EventType, SceneKind, WeddingEvent, WeddingProject } from "@/lib/types";
import { fontPairings, fontStack, getFont, loadFonts } from "@/video/engine/fonts";
import { PaletteDots } from "../gallery/PaletteDots";
import { cover } from "../player/LivePreview";
import { Choice, Field, PhotoField, TextField, Toggle } from "./fields";

export interface SectionProps { project: WeddingProject; update: (change: (p: WeddingProject) => WeddingProject) => void; show: (kind: SceneKind, eventId?: string) => void }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function CoupleSection({ project: p, update, show }: SectionProps) {
  const set = (c: Partial<WeddingProject["couple"]>, scene: SceneKind = "couple") => { update((x) => ({ ...x, couple: { ...x.couple, ...c } })); show(scene); };
  const bride = <TextField key="b" name="bride" label="Bride’s name" value={p.couple.bride} max={LIMITS.name} onChange={(bride) => set({ bride })} warning={p.couple.bride.trim() ? undefined : "Needed before you create the video"} />;
  const groom = <TextField key="g" name="groom" label="Groom’s name" value={p.couple.groom} max={LIMITS.name} onChange={(groom) => set({ groom })} warning={p.couple.groom.trim() ? undefined : "Needed before you create the video"} />;
  return <div className="space-y-6">{p.couple.order === "bride-first" ? [bride, groom] : [groom, bride]}
    <Choice cols={2} label="Shown first" value={p.couple.order} onChange={(order) => set({ order })} options={[{ id: "bride-first", name: "Bride" }, { id: "groom-first", name: "Groom" }]} />
    <PhotoField label="Couple photograph" hint="Optional. Adds a photo scene to the film." value={p.couple.photo} onChange={(photo) => set({ photo }, photo ? "portrait" : "couple")} />
    {p.couple.photo && <Field label="Photo position" hint="Move the crop up or down so faces sit well.">{(a) => <input {...a} type="range" min={0} max={100} value={p.couple.photoFocus} onChange={(e) => set({ photoFocus: Number(e.target.value) }, "portrait")} className="h-11 w-full accent-burgundy" />}</Field>}
    <TextField label="Invite a particular guest" placeholder="The Kapoor family" hint="Optional. Opens the film with “Dear …” so you can make a version for each family." value={p.guestName} max={LIMITS.guest} onChange={(guestName) => { update((x) => ({ ...x, guestName })); show("opening"); }} />
  </div>;
}
export function WeddingSection({ project: p, update, show }: SectionProps) {
  const set = (w: Partial<WeddingProject["wedding"]>) => { update((x) => ({ ...x, wedding: { ...x.wedding, ...w } })); show("venue"); }; const w = p.wedding;
  return <div className="space-y-6">
    <div className="grid grid-cols-2 gap-3"><Field label="Wedding date" warning={!w.date ? "Choose a date" : w.date < today() ? "This date has passed" : undefined}>{(a) => <input {...a} data-field="date" type="date" value={w.date} max="2099-12-31" onChange={(e) => set({ date: e.target.value })} className="field" />}</Field><Field label="Time">{(a) => <input {...a} type="time" value={w.time} onChange={(e) => set({ time: e.target.value })} className="field" />}</Field></div>
    <TextField name="venue" label="Venue" value={w.venue} max={LIMITS.venue} onChange={(venue) => set({ venue })} warning={w.venue.trim() || w.city.trim() ? undefined : "Add a venue or a city"} /><TextField label="City" value={w.city} max={LIMITS.city} onChange={(city) => set({ city })} />
    <TextField label="RSVP contact" placeholder="Rohan, 98xxx xxxxx" hint="Optional. Anyone who receives the video can see this." value={w.rsvp} max={LIMITS.rsvp} onChange={(rsvp) => set({ rsvp })} />
  </div>;
}
export function FamilySection({ project: p, update, show }: SectionProps) {
  const set = (f: Partial<WeddingProject["family"]>) => { update((x) => ({ ...x, family: { ...x.family, ...f } })); show("family"); }; const f = p.family; const [more, setMore] = useState(!!(f.brideGrandparents || f.groomGrandparents));
  return <div className="space-y-6">
    <TextField label="Bride’s parents" value={f.brideParents} max={LIMITS.parents} onChange={(brideParents) => set({ brideParents })} /><TextField label="Groom’s parents" value={f.groomParents} max={LIMITS.parents} onChange={(groomParents) => set({ groomParents })} />
    {more ? <><TextField label="Bride’s grandparents" value={f.brideGrandparents} max={LIMITS.parents} onChange={(brideGrandparents) => set({ brideGrandparents })} /><TextField label="Groom’s grandparents" value={f.groomGrandparents} max={LIMITS.parents} onChange={(groomGrandparents) => set({ groomGrandparents })} /></> : <button type="button" onClick={() => setMore(true)} className="btn-quiet min-h-11 px-4"><Plus size={18} /> Add grandparents</button>}
    <TextField multiline label="Family message" value={f.message} max={LIMITS.message} onChange={(message) => set({ message })} hint="Two or three lines read best on a phone." />
    <Field label="Opening invocation">{(a) => <select {...a} className="field" value={p.invocation} onChange={(e) => { const invocation = e.target.value as WeddingProject["invocation"]; update((x) => ({ ...x, invocation })); show("opening"); }}><option value="none">None</option><option value="ganesh">॥ श्री गणेशाय नमः ॥</option><option value="om">ॐ</option><option value="shubh">॥ शुभ विवाह ॥</option><option value="custom">Write our own</option></select>}</Field>
    {p.invocation === "custom" && <TextField label="Your invocation" value={p.invocationText} max={80} onChange={(invocationText) => { update((x) => ({ ...x, invocationText })); show("opening"); }} hint="English and Devanagari letters are supported." />}
  </div>;
}

function EventCard({ event: e, index, total, set, move, remove, show }: { event: WeddingEvent; index: number; total: number; set: (c: Partial<WeddingEvent>) => void; move: (by: number) => void; remove: () => void; show: () => void }) {
  const drag = useDragControls(); const icon = "grid size-11 place-items-center rounded-full text-stone transition-colors hover:bg-cream hover:text-burgundy disabled:opacity-30"; const label = e.name || `event ${index + 1}`;
  return (
    <Reorder.Item value={e.id} dragListener={false} dragControls={drag} className="rounded-xl border border-sand bg-white p-4" onFocusCapture={show}>
      <div className="mb-3 flex items-center"><button type="button" className={`${icon} -ml-3 touch-none cursor-grab`} aria-label={`Drag ${label} to reorder`} onPointerDown={(x) => drag.start(x)}><GripVertical size={18} /></button><span className="flex-1 truncate font-display text-[20px] text-burgundy">{e.name || "New event"}</span><button type="button" className={icon} disabled={index === 0} onClick={() => move(-1)} aria-label={`Move ${label} earlier`}><ArrowUp size={18} /></button><button type="button" className={icon} disabled={index === total - 1} onClick={() => move(1)} aria-label={`Move ${label} later`}><ArrowDown size={18} /></button><button type="button" className={`${icon} -mr-2`} onClick={remove} aria-label={`Remove ${label}`}><Trash2 size={18} /></button></div>
      <div className="space-y-4"><TextField name={`event-${e.id}`} label="Event name" value={e.name} max={LIMITS.eventName} onChange={(name) => set({ name })} warning={e.name.trim() ? undefined : "Name this event, or remove it"} />
        <div className="grid grid-cols-2 gap-3"><Field label="Date">{(a) => <input {...a} type="date" className="field" value={e.date} max="2099-12-31" onChange={(x) => set({ date: x.target.value })} />}</Field><Field label="Time">{(a) => <input {...a} type="time" className="field" value={e.time} onChange={(x) => set({ time: x.target.value })} />}</Field></div>
        <TextField label="Venue" value={e.venue} max={LIMITS.venue} onChange={(venue) => set({ venue })} /></div>
    </Reorder.Item>
  );
}
export function EventsSection({ project: p, update, show }: SectionProps) {
  const set = (fn: (e: WeddingEvent[]) => WeddingEvent[]) => update((x) => ({ ...x, events: fn(x.events) })); const used = new Set(p.events.map((e) => e.type)); const types = (Object.keys(EVENT_NAMES) as EventType[]).filter((t) => t === "custom" || !used.has(t)); const full = p.events.length >= LIMITS.events;
  const move = (i: number, by: number) => { set((list) => { const next = [...list]; const [x] = next.splice(i, 1); next.splice(i + by, 0, x); return next; }); show("events", p.events[i].id); };
  return <div>
    {!p.events.length && <p className="mb-4 rounded-xl bg-cream p-4 text-stone">No events yet. Add the functions your guests are invited to.</p>}
    <Reorder.Group axis="y" values={p.events.map((e) => e.id)} onReorder={(ids: string[]) => set((list) => ids.map((id) => list.find((e) => e.id === id)!))} className="space-y-3">
      {p.events.map((e, i) => <EventCard key={e.id} event={e} index={i} total={p.events.length} show={() => show("events", e.id)} move={(by) => move(i, by)} remove={() => { set((l) => l.filter((x) => x.id !== e.id)); show("events"); }} set={(c) => { set((l) => l.map((x) => (x.id === e.id ? { ...x, ...c } : x))); show("events", e.id); }} />)}
    </Reorder.Group>
    <div className="mt-5"><p className="mb-2 font-medium">{full ? `You have reached ${LIMITS.events} events` : "Add an event"}</p>{!full && <div className="flex flex-wrap gap-2">{types.map((t) => <button key={t} type="button" onClick={() => { const e = newEvent(t, p.wedding.date, "", ""); set((l) => [...l, e]); show("events", e.id); }} className="flex min-h-11 items-center gap-1.5 rounded-full border border-sand bg-white px-4 text-[16px] hover:border-burgundy hover:text-burgundy"><Plus size={16} />{t === "custom" ? "Something else" : EVENT_NAMES[t]}</button>)}</div>}</div>
  </div>;
}
export function DesignSection({ project: p, update, show }: SectionProps) {
  const t = getTemplate(p.templateId)!; const set = (d: Partial<WeddingProject["design"]>, scene: SceneKind = "couple") => { update((x) => ({ ...x, design: { ...x.design, ...d } })); show(scene); };
  const fonts = [{ ...t.fonts, name: "As designed" }, ...fontPairings];
  useEffect(() => { void loadFonts([...new Set([t.fonts, ...fontPairings].map((f) => f.script ?? f.display))]); }, [t]);
  return <div className="space-y-7">
    <fieldset><legend className="mb-2 font-medium">Colours</legend><PaletteDots palettes={t.palettes} value={p.design.paletteId} onChange={(paletteId) => set({ paletteId })} /></fieldset>
    <fieldset><legend className="mb-2 font-medium">Lettering</legend><div className="grid grid-cols-2 gap-2">{fonts.map((f) => { const font = getFont(f.script ?? f.display); return <button key={f.id} type="button" aria-pressed={p.design.fontPairingId === f.id} onClick={() => set({ fontPairingId: f.id })} className="rounded-lg border border-sand bg-white px-3 py-2.5 text-left transition-colors hover:border-gold aria-pressed:border-burgundy aria-pressed:ring-1 aria-pressed:ring-burgundy"><span className="block truncate text-[25px] leading-[1.55] text-burgundy" style={{ fontFamily: fontStack(font), fontSize: 25 * font.scale }}>{p.couple.bride || "Ananya"}</span><span className="mt-1 block text-[15px] text-stone">{f.name}</span></button>; })}</div></fieldset>
    {t.supports.align && <Choice label="Text alignment" value={p.design.align} onChange={(align) => set({ align })} options={[{ id: "left", name: "Left" }, { id: "center", name: "Centre" }, { id: "right", name: "Right" }]} />}
    <Choice label="Background" value={p.design.background} onChange={(background) => set({ background })} options={[{ id: "signature", name: "Full artwork" }, { id: "calm", name: "Softened" }, { id: "photo", name: "Our photo" }]} />
    {p.design.background === "photo" && <PhotoField label="Background photograph" hint="It is softened behind the text so every word stays readable. Until you add one, the artwork is shown." value={p.design.backgroundPhoto} onChange={(backgroundPhoto) => set({ backgroundPhoto })} />}
    <div className="divide-y divide-sand border-y border-sand"><Toggle label="Decorations" note="Flowers, lamps, borders and other artwork" checked={p.design.ornaments} onChange={(ornaments) => set({ ornaments })} />{t.supports.particles && <Toggle label="Floating particles" note="Petals, gold dust, stars or fireflies" checked={p.design.particles} onChange={(particles) => set({ particles })} />}</div>
    <fieldset><legend className="font-medium">Change the design</legend><p className="mb-3 text-[15px] text-stone">Your details come with you.</p><div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-3">{templates.map((o) => <button key={o.id} type="button" aria-pressed={o.id === p.templateId} onClick={() => { update((x) => switchTemplate(x, o.id)); show("couple"); }} className="group w-[92px] shrink-0 snap-start text-left"><span className="relative block aspect-[9/16] overflow-hidden rounded-md ring-offset-2 group-aria-pressed:ring-2 group-aria-pressed:ring-burgundy"><Image src={cover(o.id)} alt="" fill sizes="92px" className="object-cover" /></span><span className="mt-1.5 block text-[14px] leading-tight">{o.name}</span></button>)}</div></fieldset>
  </div>;
}
export function MusicSection({ project: p, update }: SectionProps) {
  const set = (m: Partial<WeddingProject["music"]>) => update((x) => ({ ...x, music: { ...x.music, ...m } })); const audio = useRef<HTMLAudioElement>(null); const [playing, setPlaying] = useState<string | null>(null); const m = p.music;
  useEffect(() => { if (audio.current) audio.current.volume = m.volume; }, [m.volume, playing]);
  const listen = (id: string, file: string) => { const a = audio.current!; if (playing === id) { a.pause(); setPlaying(null); return; } a.src = `/${file}`; a.volume = m.volume; a.play().then(() => setPlaying(id), () => setPlaying(null)); };
  return <div className="space-y-6">
    <audio ref={audio} onEnded={() => setPlaying(null)} preload="none" />
    <Toggle label="Music in the video" checked={!m.muted} onChange={(on) => set({ muted: !on })} />
    <fieldset disabled={m.muted} className="space-y-2 disabled:opacity-50"><legend className="mb-2 font-medium">Track</legend>{musicTracks.map((t) => <div key={t.id} className={`flex items-center rounded-xl border bg-white transition-colors ${m.trackId === t.id ? "border-burgundy ring-1 ring-burgundy" : "border-sand hover:border-gold"}`}><button type="button" onClick={() => listen(t.id, t.file)} aria-label={playing === t.id ? `Stop ${t.name}` : `Listen to ${t.name}`} className="m-1.5 grid size-11 shrink-0 place-items-center rounded-full bg-cream text-burgundy hover:bg-sand">{playing === t.id ? <Pause size={18} /> : <Play size={18} />}</button><button type="button" aria-pressed={m.trackId === t.id} onClick={() => set({ trackId: t.id })} className="min-h-14 flex-1 py-2 pl-2 pr-4 text-left leading-tight"><span className="block font-medium">{t.name}</span><span className="text-[15px] text-stone">{t.mood}</span></button></div>)}</fieldset>
    <Field label={`Volume ${Math.round(m.volume * 100)}%`}>{(a) => <input {...a} type="range" min={0} max={1} step={0.05} disabled={m.muted} value={m.volume} onChange={(e) => set({ volume: Number(e.target.value) })} className="h-11 w-full accent-burgundy" />}</Field>
    <p className="text-[15px] text-stone">Every track is original to this studio and safe to share. Film songs are not included because they need a licence.</p>
  </div>;
}
export function LanguageSection({ project: p, update, show }: SectionProps) {
  return <div className="space-y-5"><Choice label="Wording" value={p.language} onChange={(language) => { update((x) => ({ ...x, language })); show("couple"); }} options={[{ id: "en", name: "English" }, { id: "hi", name: "हिन्दी" }, { id: "bilingual", name: "Both" }]} />
    <p className="text-stone">This changes the built-in phrases, months and event names. Names, venues and your message always appear exactly as you type them, so type those in Devanagari if you would like them in Hindi.</p>
    {p.language === "hi" && p.design.fontPairingId !== "devanagari" && <button type="button" className="btn-quiet" onClick={() => { update((x) => ({ ...x, design: { ...x.design, fontPairingId: "devanagari" } })); show("couple"); }}>Use lettering made for Hindi</button>}</div>;
}
