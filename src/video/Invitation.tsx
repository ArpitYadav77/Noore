import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getTemplate, templates } from "../lib/catalog";
import { getTrack } from "../lib/music";
import type { WeddingProject } from "../lib/types";
import { alpha, InvitationProvider, ramp, useInvitation, type Exit, type InvitationContext } from "./engine/context";
import { getFont, resolvePairing, useFonts } from "./engine/fonts";
import { FitBox } from "./engine/text";
import { buildTimeline, FPS, OVERLAP } from "./engine/timeline";
import { Particles } from "./primitives/particles";
import { defaultScenes } from "./scenes/blocks";
import { artwork } from "./templates";

export type InvitationProps = { project: WeddingProject; /** Still images and silent website previews. */ silent?: boolean };

/** The one component used by the website preview, the studio, the thumbnails and the exported MP4. */
export function Invitation({ project, silent }: InvitationProps) {
  const template = getTemplate(project.templateId) ?? templates[0];
  const pairing = resolvePairing(template.fonts, project.design.fontPairingId);
  const ready = useFonts([pairing.display, pairing.body, ...(pairing.script ? [pairing.script] : [])]);
  const art = artwork[template.id];
  const value = useMemo<InvitationContext>(() => ({
    project, template, theme: art.theme,
    pal: template.palettes.find((x) => x.id === project.design.paletteId) ?? template.palettes[0],
    fonts: { display: getFont(pairing.display), body: getFont(pairing.body), script: pairing.script ? getFont(pairing.script) : null },
    align: template.supports.align ? project.design.align : "center",
    timeline: buildTimeline(template, project),
    signature: JSON.stringify([project.couple, project.wedding, project.family, project.events, project.design, project.language, project.invocation, project.invocationText, project.guestName, ready]),
  }), [project, template, art, pairing, ready]);
  const { Stage, Front } = art; const { pal, timeline } = value; const mode = project.design.background;
  return (
    <InvitationProvider value={value}>
      <AbsoluteFill style={{ background: pal.bg, overflow: "hidden", color: pal.ink }}>
        {mode === "photo" && project.design.backgroundPhoto ? <PhotoBackground src={project.design.backgroundPhoto} /> : <Stage />}
        {mode === "calm" && <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 56% at 50% 50%, ${alpha(pal.surface, 0.9)} 40%, ${alpha(pal.surface, 0.35)} 100%)` }} />}
        {ready && timeline.scenes.map((scene) => {
          const Scene = art.scenes?.[scene.kind] ?? defaultScenes[scene.kind]; const own = art.scenes?.[scene.kind] && (Scene as { fullBleed?: boolean }).fullBleed;
          return (
            <Sequence key={scene.key} from={scene.from} durationInFrames={scene.duration} layout="none" name={scene.kind}>
              <Shell exit={art.theme.exit} duration={scene.duration} last={scene.index === timeline.scenes.length - 1}>
                {own ? <Scene scene={scene} /> : <FitBox box={art.box(scene.kind, scene)}><Scene scene={scene} /></FitBox>}
              </Shell>
            </Sequence>
          );
        })}
        {Front && mode !== "photo" && <Front />}
      </AbsoluteFill>
      {!silent && !project.music.muted && project.music.volume > 0 && <Music id={project.music.trackId} volume={project.music.volume} />}
    </InvitationProvider>
  );
}

function Shell({ exit, duration, last, children }: { exit: Exit; duration: number; last: boolean; children: ReactNode }) {
  const p = last ? 0 : ramp(useCurrentFrame(), duration - OVERLAP - 6, duration - 3, (x) => x * x);
  const transform = { fade: "none", blur: "none", lift: `translateY(${-90 * p}px)`, zoom: `scale(${1 + 0.12 * p})`, left: `translateX(${-160 * p}px)` }[exit];
  return <AbsoluteFill style={{ opacity: 1 - p, transform: p ? transform : undefined, filter: exit === "blur" && p > 0 ? `blur(${p * 14}px)` : undefined }}>{children}</AbsoluteFill>;
}

function PhotoBackground({ src }: { src: string }) {
  const { pal, timeline } = useInvitation(); const t = useCurrentFrame() / timeline.durationInFrames; const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  return <AbsoluteFill>
    {!bad && <Img src={src} onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + t * 0.15})` }} />}
    <AbsoluteFill style={{ background: alpha(pal.surface, 0.78) }} /><AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 50%, ${alpha(pal.bg, 0.6)})` }} />
    <div style={{ position: "absolute", inset: 48, border: `3px solid ${alpha(pal.accent, 0.8)}` }} /><div style={{ position: "absolute", inset: 64, border: `1px solid ${alpha(pal.accent, 0.8)}` }} />
    <Particles kind="dust" colors={[pal.accent, pal.accent2]} count={40} />
  </AbsoluteFill>;
}

function Music({ id, volume }: { id: string; volume: number }) {
  const { durationInFrames } = useVideoConfig(); const track = getTrack(id);
  if (!track) return null;
  return <Html5Audio loop src={staticFile(track.file)} volume={(f) => volume * interpolate(f, [0, FPS, durationInFrames - 2 * FPS, durationInFrames - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
}
