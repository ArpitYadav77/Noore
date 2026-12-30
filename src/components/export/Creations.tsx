"use client";
import { Copy, Download, Film, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getTemplate } from "@/lib/catalog";
import { dateParts } from "@/lib/i18n";
import { projectTitle } from "@/lib/project";
import { downloadUrl, isDone, isUnlocked, renders } from "@/lib/render-client";
import { projects } from "@/lib/store/projects";
import type { RenderJob, WeddingProject } from "@/lib/types";
import { LazyStill } from "../player/LivePreview";

function Creation({ project: p, onDelete, onCopy }: { project: WeddingProject; onDelete: () => void; onCopy: () => void }) {
  const [job, setJob] = useState<RenderJob | null>(null); const id = p.renderIds[0]; const t = getTemplate(p.templateId)!; const d = dateParts(p.wedding.date, "en");
  useEffect(() => { if (!id) return; let live = true; let timer: ReturnType<typeof setTimeout>; const tick = () => renders.get(id).then((j) => { if (!live) return; setJob(j); if (!isDone(j)) timer = setTimeout(tick, 2500); else if (j.access?.state === "checking") timer = setTimeout(tick, 8000); }, () => {}); void tick(); return () => { live = false; clearTimeout(timer); }; }, [id]);
  const done = job?.status === "completed" && job.media; const unlocked = isUnlocked(job); const state = job?.access?.state; const active = job && !isDone(job); const icon = "grid size-11 place-items-center rounded-full text-stone transition-colors hover:bg-cream hover:text-burgundy";
  return (
    <li className="grid grid-cols-[104px_1fr] gap-5 border-t border-sand py-7 sm:grid-cols-[132px_1fr] sm:gap-8">
      <Link href={`/studio/${p.id}`} aria-label={`Open ${projectTitle(p)}`} className="relative block aspect-[9/16] overflow-hidden rounded-lg bg-cream shadow-card"><LazyStill project={p} /></Link>
      <div className="flex min-w-0 flex-col">
        <h2 className="text-[25px] leading-tight text-burgundy [overflow-wrap:anywhere] sm:text-[30px]"><Link href={`/studio/${p.id}`}>{projectTitle(p)}</Link></h2>
        <p className="mt-1 text-stone">{t.name}{d ? `, ${d.day} ${d.month} ${d.year}` : ""}</p>
        <p className="mt-1 text-[16px] text-stone" role="status">{active ? <span className="flex items-center gap-2"><LoaderCircle size={16} className="animate-spin" /> {job.message}, {Math.round(job.progress * 100)}%</span> : done && !unlocked ? (state === "checking" ? "We are checking your payment" : state === "rejected" ? "Payment not found, please check it" : "Video ready to unlock") : done ? (p.updatedAt > job.createdAt ? "Video ready, edited since" : "Video ready") : job?.status === "failed" ? "The last video did not finish" : "No video yet"}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link href={`/studio/${p.id}`} className="btn-primary min-h-11 px-5"><Pencil size={16} /> Edit</Link>
          <Link href={`/export/${p.id}`} className="btn-quiet min-h-11 px-5"><Film size={16} /> {done ? "Video" : "Create video"}</Link>
          {done && !unlocked && state !== "checking" && <Link href={`/checkout?video=${job.id}`} className="btn-gold min-h-11 px-5">Unlock</Link>}
          <span className="flex">{done && unlocked && <a href={downloadUrl(job)} download className={icon} aria-label={`Download the video of ${projectTitle(p)}`}><Download size={18} /></a>}<button type="button" className={icon} onClick={onCopy} aria-label={`Duplicate ${projectTitle(p)}`}><Copy size={18} /></button><button type="button" className={icon} onClick={onDelete} aria-label={`Delete ${projectTitle(p)}`}><Trash2 size={18} /></button></span>
        </div>
      </div>
    </li>
  );
}
export function Creations() {
  const [list, setList] = useState<WeddingProject[] | null>(null); const [error, setError] = useState(""); const [target, setTarget] = useState<WeddingProject | null>(null); const dialog = useRef<HTMLDialogElement>(null);
  const load = useCallback(() => projects.list().then((l) => { setList(l); setError(""); }, (e: Error) => { setList([]); setError(e.message); }), []); useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (target) dialog.current?.showModal(); else dialog.current?.close(); }, [target]);
  const remove = async () => { const p = target!; setTarget(null); try { await projects.remove(p.id); await Promise.allSettled(p.renderIds.map((r) => renders.remove(r))); } catch (e) { setError((e as Error).message); } await load(); };
  const copy = async (p: WeddingProject) => { const now = new Date().toISOString(); try { await projects.save({ ...structuredClone(p), id: crypto.randomUUID(), createdAt: now, updatedAt: now, renderIds: [] }); } catch (e) { setError((e as Error).message); } await load(); };
  if (!list) return <p role="status" className="py-20 text-center text-stone">Opening your library</p>;
  return <>
    {error && <p role="alert" className="mb-6 rounded-xl bg-[#fbeae4] p-4">{error} <button type="button" className="link" onClick={() => void load()}>Try again</button></p>}
    {list.length ? <ul className="border-b border-sand">{list.map((p) => <Creation key={p.id} project={p} onDelete={() => setTarget(p)} onCopy={() => void copy(p)} />)}</ul> : !error && <div className="rounded-2xl bg-cream px-6 py-16 text-center"><p className="font-display text-[30px] text-burgundy">Your first invitation starts with a design</p><p className="mx-auto mt-2 max-w-[46ch] text-stone">Everything you make is saved here automatically, so you can come back and change it.</p><Link href="/templates" className="btn-primary mt-7">Explore Invitations</Link></div>}
    <dialog ref={dialog} onClose={() => setTarget(null)} aria-labelledby="del-t" className="m-auto w-[min(440px,calc(100vw-32px))] rounded-2xl bg-ivory p-7"><h2 id="del-t" className="text-[27px] leading-tight text-burgundy">Delete this invitation?</h2><p className="mt-3 text-stone">{target && projectTitle(target)} and its videos will be removed for good.</p><div className="mt-7 flex flex-wrap gap-3"><button type="button" className="btn-primary" onClick={() => void remove()}>Delete</button><button type="button" className="btn-quiet" onClick={() => setTarget(null)}>Keep it</button></div></dialog>
  </>;
}
