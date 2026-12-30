"use client";
import { ArrowLeft, CircleAlert, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTemplate } from "@/lib/catalog";
import { dateParts } from "@/lib/i18n";
import { getTrack } from "@/lib/music";
import { exportIssues, projectTitle } from "@/lib/project";
import { PRICES, rupees } from "@/lib/pricing";
import { isDone, isUnlocked, renders } from "@/lib/render-client";
import { useProject } from "@/lib/store/use-project";
import type { ExportQuality, RenderJob, WeddingProject } from "@/lib/types";
import { buildTimeline, FPS } from "@/video/engine/timeline";
import { LazyPlayer, LazyStill } from "../player/LivePreview";
import { ShareActions } from "./ShareActions";

export const shareMessage = (p: WeddingProject) => { const d = dateParts(p.wedding.date, "en"); return [`You are invited to the wedding of ${projectTitle(p)}.`, d?.full, [p.wedding.venue, p.wedding.city].filter(Boolean).join(", ")].filter(Boolean).join("\n"); };
const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;

/** Rests on the couple's names, because the first frame is still empty, then plays from the beginning. */
function Film({ src, cover }: { src: string; cover: number }) {
  const started = useRef(false);
  return <video src={src} controls playsInline preload="metadata" onLoadedMetadata={(e) => { if (!started.current) e.currentTarget.currentTime = cover; }} onPlay={(e) => { if (!started.current) { started.current = true; if (Math.abs(e.currentTarget.currentTime - cover) < 0.05) e.currentTarget.currentTime = 0; } }} className="aspect-[9/16] w-full rounded-[10px] bg-burgundy-deep shadow-lift" />;
}
export function ExportRoom({ id }: { id: string }) {
  const { project, update, flush } = useProject(id); const [job, setJob] = useState<RenderJob | null | undefined>(undefined); const [quality, setQuality] = useState<ExportQuality>("full"); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [lost, setLost] = useState(false);
  const latestId = project?.renderIds[0]; const jobId = job?.id ?? latestId; const loaded = project !== undefined;
  useEffect(() => { if (!loaded) return; if (!latestId) { setJob((j) => j ?? null); return; } let live = true; renders.get(latestId).then((j) => live && setJob(j), () => live && setJob((x) => x ?? null)); return () => { live = false; }; }, [loaded, latestId]);
  const active = !!job && !isDone(job);
  useEffect(() => { // Poll while rendering. Slow down after a failure so a dropped connection recovers by itself.
    if (!active || !jobId) return; let live = true; let timer: ReturnType<typeof setTimeout>;
    const tick = async () => { try { const j = await renders.get(jobId); if (!live) return; setJob(j); setLost(false); if (!isDone(j)) timer = setTimeout(tick, 1200); } catch (e) { if (!live) return; if ((e as { status?: number }).status === 404) { setJob(null); setError("That video is no longer available. Please create it again."); return; } setLost(true); timer = setTimeout(tick, 4000); } };
    timer = setTimeout(tick, 700); return () => { live = false; clearTimeout(timer); };
  }, [active, jobId]);
  const checking = job?.access?.state === "checking";
  useEffect(() => { if (!checking || !jobId) return; const t = setInterval(() => { renders.get(jobId).then(setJob, () => {}); }, 6000); return () => clearInterval(t); }, [checking, jobId]);
  const run = useCallback(async (fn: () => Promise<RenderJob>) => { setBusy(true); setError(""); try { setJob(await fn()); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }, []);
  const seconds = useMemo(() => (project ? Math.round(buildTimeline(getTemplate(project.templateId)!, project).durationInFrames / FPS) : 0), [project]);
  const cover = useMemo(() => (project ? (buildTimeline(getTemplate(project.templateId)!, project).scenes.find((x) => x.kind === "couple")?.hold ?? 0) / FPS : 0), [project]);
  if (project === undefined || (project && job === undefined)) return <div className="shell py-32 text-center text-stone" role="status">Opening your invitation</div>;
  if (project === null) return <div className="shell py-28 text-center"><h1 className="text-[38px] text-burgundy">We could not find that invitation</h1><Link href="/my-creations" className="btn-primary mt-7">My creations</Link></div>;
  const p = project; const issues = exportIssues(p); const t = getTemplate(p.templateId)!; const done = job?.status === "completed" && job.media; const unlocked = isUnlocked(job); const access = job?.access; const stale = done && p.updatedAt > job.createdAt;
  const create = () => run(async () => { const j = await renders.start(p, { quality }); update((x) => ({ ...x, renderIds: [j.id, ...x.renderIds.filter((r) => r !== j.id)].slice(0, 20) }), false); await flush(); return j; });
  const pct = Math.round((job?.progress ?? 0) * 100);
  const form = <>
    <fieldset className="mt-7"><legend className="mb-2 font-medium">Quality</legend><div className="grid gap-2 sm:grid-cols-2">{([["full", "Full quality", "1080 × 1920. The sharpest picture. Takes a few minutes."], ["light", "Light", "720 × 1280. Smaller file, quicker to make."]] as const).map(([v, n, d]) => <label key={v} className="flex gap-3 rounded-xl border border-sand bg-white p-4 transition-colors hover:border-gold has-checked:border-burgundy has-checked:ring-1 has-checked:ring-burgundy"><input type="radio" name="quality" checked={quality === v} onChange={() => setQuality(v)} className="mt-1.5 accent-burgundy" /><span><span className="block font-medium">{n}</span><span className="text-[15px] text-stone">{d}</span></span></label>)}</div></fieldset>
    {issues.length > 0 && <div className="mt-6 rounded-xl bg-[#fbeccd] p-5"><p className="font-medium">A few details are missing</p><ul className="mt-2 space-y-1">{issues.map((i) => <li key={i.field}><Link className="link inline-block py-1" href={`/studio/${id}?section=${i.section}&field=${i.field}`}>{i.message}</Link></li>)}</ul></div>}
    <button type="button" className="btn-primary mt-6 w-full sm:w-auto" disabled={busy || issues.length > 0} onClick={() => void create()}>{busy && <LoaderCircle size={18} className="animate-spin" />}{done ? "Create a new version" : "Create my video"}</button>
    {!done && <p className="mt-3 text-[16px] text-stone">Making the video is free. To download it, get lifetime access to every design for {rupees(PRICES.lifetime)}.</p>}
  </>;
  return (
    <div className="shell grid gap-10 py-8 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-20 lg:py-14">
      <div className="order-2 mx-auto w-full max-w-[340px] lg:order-1 [&_.relative.overflow-hidden]:rounded-[10px] [&_.relative.overflow-hidden]:shadow-lift">{done && unlocked ? <Film key={job.id} src={job.media!.url} cover={cover} /> : active ? <div className="relative aspect-[9/16] overflow-hidden"><LazyStill project={p} /></div> : <LazyPlayer project={p} />}</div>
      <div className="order-1 lg:order-2">
        <Link href={`/studio/${id}`} className="link inline-flex min-h-11 items-center gap-1.5"><ArrowLeft size={17} /> Back to editing</Link>
        <h1 className="mt-3 text-[38px] leading-[1.100] text-burgundy sm:text-[52px]">{active ? "Your film is being made" : done && !unlocked ? "Your film is ready" : stale ? "Your earlier video" : done ? "Ready to share" : projectTitle(p)}</h1>
        <p className="mt-3 text-[18px] text-stone">{stale ? "Now editing: " : ""}{done || active ? `${projectTitle(p)}, ` : ""}{t.name}, about {seconds} seconds, {p.music.muted ? "no music" : `with ${getTrack(p.music.trackId)?.name}`}</p>
        {active && <div className="mt-8 rounded-2xl bg-cream p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-4"><p role="status" className="font-medium">{job.message}</p><span className="font-display text-[34px] leading-none text-burgundy tabular-nums">{pct}%</span></div>
          <div role="progressbar" aria-label="Video progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2 overflow-hidden rounded-full bg-sand"><div className="h-full origin-left rounded-full bg-burgundy transition-transform duration-700" style={{ transform: `scaleX(${Math.max(0.01, job.progress)})` }} /></div>
          <p className="mt-4 text-[16px] text-stone">{lost ? "Reconnecting. Your video is still being made." : "You can leave this page. The video will be waiting in My creations."}</p>
          <button type="button" className="btn-quiet mt-5 min-h-11" disabled={busy} onClick={() => void run(() => renders.cancel(job.id))}>Cancel</button></div>}
        {(job?.status === "failed" || job?.status === "cancelled") && <div role="alert" className="mt-8 rounded-2xl border border-[#d9a79a] bg-[#fbeae4] p-6"><p className="flex items-center gap-2 font-medium"><CircleAlert size={19} /> {job.status === "failed" ? "The video could not be finished" : "You cancelled this video"}</p>{job.error && <p className="mt-2 break-words text-[15px] text-stone">{job.error}</p>}<button type="button" className="btn-primary mt-5" disabled={busy || issues.length > 0} onClick={() => void (p.updatedAt > job.createdAt ? create() : run(() => renders.retry(job.id)))}>Try again</button></div>}
        {error && <p role="alert" className="mt-5 text-[#a3201f]">{error}</p>}
        {done && <div className="mt-8">{unlocked ? <ShareActions job={job} message={shareMessage(p)} /> : checking ? <div role="status" className="rounded-2xl bg-cream p-6"><p className="font-medium">We are checking your payment</p><p className="mt-1 text-stone">The download opens here once it is confirmed. You can leave this page.</p></div> : <div className="rounded-2xl bg-cream p-6">{access?.state === "rejected" && <p role="alert" className="mb-4 font-medium text-[#a3201f]">We could not find your last payment. Please check the UPI reference.</p>}<p className="text-stone">Watch the preview for free. Unlock it to download and share: one payment of {rupees(PRICES.lifetime)} opens this video and every design, for life.</p><Link href={`/checkout?video=${job.id}`} className="btn-primary mt-4">Unlock my video</Link></div>}<p className="mt-4 text-[15px] text-stone">MP4, {job.media!.width} × {job.media!.height}, {Math.round(job.media!.durationSeconds)} seconds, {mb(job.media!.bytes)}</p>{stale && <p className="mt-5 rounded-xl bg-[#fbeccd] p-4">You have edited this invitation since this video was made. The video you download is the earlier version. Create a new version to include your changes.</p>}<details className="mt-6 border-t border-sand pt-4" open={!!stale}><summary className="min-h-11 py-2 font-medium text-burgundy">Create another version</summary>{form}</details></div>}
        {!done && !active && form}
      </div>
    </div>
  );
}
