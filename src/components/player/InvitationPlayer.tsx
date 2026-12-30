"use client";
import { Player, type PlayerRef } from "@remotion/player";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTemplate, templates } from "@/lib/catalog";
import type { SceneKind, WeddingProject } from "@/lib/types";
import { buildTimeline, FPS, HEIGHT, WIDTH, type TimelineScene } from "@/video/engine/timeline";
import { Invitation, type InvitationProps } from "@/video/Invitation";

export interface InvitationPlayerProps {
  project: WeddingProject;
  /** Website previews have no controls and no sound. */
  mode?: "ambient" | "full";
  autoPlay?: boolean;
  /** Jumps to a scene and holds there. Change nonce to repeat the same jump. */
  focus?: { kind: SceneKind; eventId?: string; nonce: number } | null;
  className?: string;
  tone?: "light" | "dark";
}
const SCENE_NAMES: Record<SceneKind, string> = { opening: "Opening", couple: "Couple", portrait: "Photo", family: "Family", events: "Events", venue: "Date and venue", closing: "Closing" };

export default function InvitationPlayer({ project, mode = "full", autoPlay = true, focus, className = "", tone = "light" }: InvitationPlayerProps) {
  const ref = useRef<PlayerRef>(null); const box = useRef<HTMLDivElement>(null);
  const timeline = useMemo(() => buildTimeline(getTemplate(project.templateId) ?? templates[0], project), [project]);
  const inputProps = useMemo<InvitationProps>(() => ({ project, silent: mode === "ambient" }), [project, mode]);
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = !reduced && autoPlay; const initial = useRef(start ? 0 : (timeline.scenes.find((s) => s.kind === "couple")?.hold ?? 0));
  const pausedByScroll = useRef(false);

  useEffect(() => { // Never spend battery on a preview nobody can see.
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { const p = ref.current; if (!p) return; if (!e.isIntersecting && p.isPlaying()) { p.pause(); pausedByScroll.current = true; } else if (e.isIntersecting && pausedByScroll.current) { pausedByScroll.current = false; p.play(); } });
    io.observe(el); return () => io.disconnect();
  }, []);
  const target = focus ? (timeline.scenes.find((s) => s.kind === focus.kind && (!focus.eventId || s.events.some((e) => e.id === focus.eventId))) ?? timeline.scenes.find((s) => s.kind === focus.kind)) : undefined;
  const hold = target?.hold;
  useEffect(() => { // Also follows the edited item when it moves to another page.
    const p = ref.current; if (!focus || !p || hold === undefined) return; p.pause(); p.seekTo(hold);
  }, [focus, hold]);
  useEffect(() => { const p = ref.current; if (p && p.getCurrentFrame() >= timeline.durationInFrames) p.seekTo(timeline.durationInFrames - 1); }, [timeline.durationInFrames]);

  return (
    <div className={className}>
      <div ref={box} className="relative overflow-hidden" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
        <Player ref={ref} component={Invitation} inputProps={inputProps} durationInFrames={timeline.durationInFrames} compositionWidth={WIDTH} compositionHeight={HEIGHT} fps={FPS} style={{ width: "100%", height: "100%" }} loop autoPlay={start} initialFrame={Math.min(initial.current, timeline.durationInFrames - 1)} initiallyMuted controls={false} clickToPlay={mode === "full"} spaceKeyToPlayOrPause={false} acknowledgeRemotionLicense />
      </div>
      {mode === "full" && <Controls player={ref} scenes={timeline.scenes} duration={timeline.durationInFrames} tone={tone} hasMusic={!project.music.muted} />}
    </div>
  );
}

function Controls({ player, scenes, duration, tone, hasMusic }: { player: React.RefObject<PlayerRef | null>; scenes: TimelineScene[]; duration: number; tone: "light" | "dark"; hasMusic: boolean }) {
  const [playing, setPlaying] = useState(false); const [muted, setMuted] = useState(true); const [frame, setFrame] = useState(0);
  useEffect(() => {
    const p = player.current; if (!p) return; let last = -9;
    const onPlay = () => setPlaying(true), onPause = () => setPlaying(false), onMute = () => setMuted(p.isMuted()); const onFrame = (e: { detail: { frame: number } }) => { if (Math.abs(e.detail.frame - last) >= 4) { last = e.detail.frame; setFrame(last); } };
    setPlaying(p.isPlaying()); setMuted(p.isMuted()); setFrame(p.getCurrentFrame());
    p.addEventListener("play", onPlay); p.addEventListener("pause", onPause); p.addEventListener("mutechange", onMute); p.addEventListener("frameupdate", onFrame);
    return () => { p.removeEventListener("play", onPlay); p.removeEventListener("pause", onPause); p.removeEventListener("mutechange", onMute); p.removeEventListener("frameupdate", onFrame); };
  }, [player]);
  const go = useCallback((s: TimelineScene) => { const p = player.current; if (!p) return; p.seekTo(p.isPlaying() ? s.from : s.hold); }, [player]);
  const active = [...scenes].reverse().find((s) => frame >= s.from) ?? scenes[0];
  const dark = tone === "dark"; const b = `grid size-11 place-items-center rounded-full transition-colors ${dark ? "text-ivory hover:bg-white/10" : "text-burgundy hover:bg-burgundy/8"}`;
  return (
    <div className="pt-2">
      <div className="flex gap-1" role="group" aria-label="Scenes">
        {scenes.map((s, i) => { const end = scenes[i + 1]?.from ?? duration; const fill = Math.max(0, Math.min(1, (frame - s.from) / (end - s.from))); return (
          <button key={s.key} type="button" onClick={() => go(s)} aria-label={`Go to ${SCENE_NAMES[s.kind]}${s.pages > 1 ? ` ${s.page + 1}` : ""}`} aria-current={s === active ? "step" : undefined} className="group h-8 min-w-0 flex-1"><span className={`block h-1 overflow-hidden rounded-full transition-[height] group-hover:h-2 ${dark ? "bg-white/25" : "bg-burgundy/15"}`}><span className={`block h-full origin-left ${dark ? "bg-gold" : "bg-burgundy"}`} style={{ transform: `scaleX(${fill})` }} /></span></button>); })}
      </div>
      <div className="@container -mt-1"><div className="flex items-center justify-between">
        <button type="button" className={b} onClick={() => player.current?.toggle()} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button type="button" className={b} onClick={() => { player.current?.seekTo(0); player.current?.play(); }} aria-label="Replay from the start"><RotateCcw size={18} /></button>
        <span className={`hidden flex-1 truncate @[210px]:block text-center text-[15px] ${dark ? "text-ivory/80" : "text-stone"}`}>{SCENE_NAMES[active.kind]}{active.pages > 1 ? ` ${active.page + 1} of ${active.pages}` : ""}</span>
        <button type="button" className={b} disabled={!hasMusic} onClick={() => { const p = player.current; if (p) { if (p.isMuted()) p.unmute(); else p.mute(); } }} aria-label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={!muted}>{muted || !hasMusic ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
      </div></div>
    </div>
  );
}
