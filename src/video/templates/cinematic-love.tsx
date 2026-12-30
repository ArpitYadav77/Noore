import { useState } from "react";
import { Img, useCurrentFrame } from "remotion";
import { alpha, blend, mix, Ornament, ramp, useInvitation, useWorld, type SceneProps, type TemplateArt } from "../engine/context";
import { T } from "../engine/text";
import { range } from "../primitives/geometry";
import { LineDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { Fill, Layer } from "../primitives/svg";
import { Gap, Kicker } from "../scenes/blocks";
import { useCopy } from "../scenes/copy";

const ridge = (seed: number, y: number, amp: number) => { let d = `M-60 ${y}`; for (let i = 0; i <= 20; i++) d += `L${-60 + i * 62} ${(y - Math.abs(Math.sin(i * 1.7 + seed) * amp) - Math.abs(Math.sin(i * 0.6 + seed * 2)) * amp * 0.9).toFixed(0)}`; return `${d}V1940H-60Z`; };
const RIDGES = [ridge(1, 1270, 120), ridge(3.1, 1400, 130), ridge(5.4, 1560, 120), ridge(8.2, 1740, 100)];
function Stage() {
  const { pal } = useInvitation(); const { frame, presence, t, index } = useWorld(); const c = useCopy(); const [bad, setBad] = useState(false); const photo = presence("portrait");
  const sunY = mix(1260, 1450, t); const dim = presence("family", "events", "venue");
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${pal.bg} 0%, ${pal.bg2} 46%, ${blend(pal.accent2, pal.bg2, 0.3)} 58%, ${blend(pal.accent, pal.accent2, 0.35)} 72%)` }} />
    <Layer>
      <defs><radialGradient id="cl-glow"><stop offset="0" stopColor={pal.accent} stopOpacity="0.75" /><stop offset="0.4" stopColor={pal.accent2} stopOpacity="0.32" /><stop offset="1" stopColor={pal.accent2} stopOpacity="0" /></radialGradient><linearGradient id="cl-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blend(pal.accent, "#fff2d8", 0.55)} /><stop offset="1" stopColor={pal.accent2} /></linearGradient></defs>
      <circle cx="540" cy={sunY} r="780" fill="url(#cl-glow)" /><circle cx="540" cy={sunY} r="290" fill="url(#cl-sun)" />
      {RIDGES.map((d, i) => <path key={i} d={d} fill={blend(blend(pal.accent2, pal.bg, 0.45), pal.bg, (i + 1) / 4)} transform={`translate(${Math.sin(index * 0.7) * (i + 1) * 9 - t * (i + 1) * 10} ${i * -4 + t * 30})`} />)}
      <Ornament>{range(7).map((i) => { const x = 260 + i * 46 + frame * 0.75, y = 1010 + Math.abs(i - 3) * 26 - frame * 0.14; const w = Math.sin(frame * 0.2 + i) * 9; return <path key={i} d={`M${x - 20} ${y - w}Q${x - 8} ${y - 8} ${x} ${y}Q${x + 8} ${y - 8} ${x + 20} ${y - w}`} fill="none" stroke={pal.bg} strokeWidth="4" strokeLinecap="round" />; })}</Ornament>
    </Layer>
    {c.photo && !bad && photo > 0 && <Fill style={{ opacity: photo }}><Img src={c.photo} onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${c.focus}%`, transform: `scale(${1.05 + frame * 0.0006})`, filter: "saturate(0.85) contrast(1.06)" }} /><Fill style={{ background: `linear-gradient(180deg, ${alpha(pal.bg, 0.45)}, transparent 40%, ${alpha(pal.bg, 0.9)} 88%)` }} /></Fill>}
    <Fill style={{ background: `radial-gradient(ellipse at 50% 48%, ${alpha(pal.bg, dim * 0.4)} 0%, ${alpha(pal.bg, 0.05 + dim * 0.36)} 45%, ${alpha(pal.bg, 0.62)} 100%)` }} />
    <Particles kind="bokeh" colors={[pal.accent, pal.accent2, "#ffffff"]} count={14} />
    <Particles kind="dust" colors={["#ffffff", pal.accent]} count={30} opacity={0.6} />
  </>;
}
function Front() {
  const { pal } = useInvitation(); const { frame, index } = useWorld(); const cut = Math.sin((index % 1) * Math.PI); const bar = mix(960, 150, ramp(frame, 4, 46)) + cut * 110;
  const x = ((frame * 5) % 2400) - 600;
  return <><Ornament><div style={{ position: "absolute", left: x - 500, top: 1080, width: 1100, height: 5, borderRadius: 9, background: `linear-gradient(90deg, transparent, ${alpha(pal.accent, 0.75)}, transparent)`, boxShadow: `0 0 34px 7px ${alpha(pal.accent, 0.22)}`, opacity: cut * 0.9 + 0.12 }} /></Ornament><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#050403" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#050403" }} /></>;
}
function Opening(_: SceneProps) {
  const c = useCopy(); const { pal } = useInvitation();
  return <>{c.invocation && <><T size={48} delay={30} color={pal.accent}>{c.invocation}</T><Gap h={40} /></>}{c.guest && <><T size={42} delay={34} color={pal.muted} width={800}>{`${c.t("dear")} ${c.guest}`}</T><Gap h={40} /></>}<Kicker k="presents" delay={34} size={38} color={pal.ink} width={860} /><Gap h={50} /><T role="display" caps size={132} width={900} maxLines={3} delay={50} tracking={0.08} weight={500} lineHeight={1.14}>{c.t("weddingOf")}</T></>;
}
function Couple(_: SceneProps) {
  const c = useCopy(); const { pal } = useInvitation(); const f = useCurrentFrame(); const push = 1 + f * 0.00045;
  return <div style={{ transform: `scale(${push})`, display: "flex", flexDirection: "column", alignItems: "center" }}><T role="display" caps size={196} width={900} maxLines={1} delay={10} tracking={0.05} weight={500} reveal="blur">{c.people[0].name}</T><T role="script" size={64} width={400} delay={34} color={pal.accent}>{c.t("weds")}</T><T role="display" caps size={196} width={900} maxLines={1} delay={24} tracking={0.05} weight={500} reveal="blur">{c.people[1].name}</T><Gap h={50} /><LineDivider delay={50} width={160} /><Gap h={26} />{c.date && <T size={44} caps tracking={0.2} width={880} delay={56}>{`${c.date.day} ${c.date.month} ${c.date.year}`}</T>}</div>;
}
function Portrait(_: SceneProps) { const c = useCopy(); const { pal } = useInvitation(); return <><T role="script" size={74} width={840} maxLines={3} delay={24} lineHeight={1.25}>{c.t("weAreGettingMarried")}</T><Gap h={20} /><Kicker k="together" delay={40} color={pal.ink} /></>; }
function Events({ scene }: SceneProps) {
  const c = useCopy(); const { pal } = useInvitation(); const e = c.event(scene.events[0]);
  return <><T role="script" size={52} width={500} delay={6} color={pal.accent}>{`${scene.page + 1} / ${scene.pages}`}</T><Gap h={20} /><T role="display" caps size={150} width={900} maxLines={2} delay={8} tracking={0.05} weight={500} reveal="blur" lineHeight={1.1}>{e.name}</T><Gap h={36} /><LineDivider delay={20} width={160} /><Gap h={26} />{e.date && <T size={50} width={880} delay={22}>{e.date.full}</T>}<T size={46} width={880} delay={28} color={pal.accent}>{[e.time, e.venue].filter(Boolean).join(" · ")}</T></>;
}
export const art: TemplateArt = {
  theme: { reveal: "blur", exit: "blur", caps: true, tracking: 0.05, head: "ink", couple: "tall", family: "columns", events: "feature", venue: "stack", portrait: "full", Divider: LineDivider },
  Stage, Front, scenes: { opening: Opening, couple: Couple, portrait: Portrait, events: Events },
  box: (k) => k === "portrait" ? { x: 90, y: 1100, w: 900, h: 560, v: "end" } : { x: 90, y: 270, w: 900, h: k === "opening" || k === "couple" ? 690 : k === "family" ? 800 : 980 },
};
