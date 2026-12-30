import { memo } from "react";
import { useCurrentFrame } from "remotion";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, Ornament, ramp, usePalette, useInvitation, useWorld, type SceneProps, type TemplateArt } from "../engine/context";
import { Appear, T } from "../engine/text";
import { Palm } from "../primitives/flora";
import { range, wave } from "../primitives/geometry";
import { Plane } from "../primitives/objects";
import { DotsDivider } from "../primitives/ornament";
import { At, Fill, Layer } from "../primitives/svg";
import { Gap, Head, Kicker } from "../scenes/blocks";
import { useCopy } from "../scenes/copy";

const Cloud = memo(function Cloud({ c }: { c: string }) { return <g fill={c}><ellipse rx="120" ry="34" /><circle cx="-46" cy="-24" r="42" /><circle cx="16" cy="-40" r="56" /><circle cx="70" cy="-18" r="36" /></g>; });
const Boat = memo(function Boat({ pal }: { pal: Palette }) { return <g><path d="M-86 0H86Q70 38 40 40H-50Q-76 34 -86 0Z" fill={pal.ink} /><path d="M-4 -10V-170L-84 -10Z" fill={pal.surface} /><path d="M6 -10V-140L66 -10Z" fill={pal.accent} /><path d="M-86 0H86" stroke={pal.accent3} strokeWidth="6" /></g>; });
const route = (t: number): [number, number] => [-80 + t * 1240, 250 - Math.sin(t * Math.PI) * 110 + Math.sin(t * Math.PI * 3) * 46];
function Stage() {
  const pal = usePalette(); const { frame, t, presence } = useWorld(); const sea = pal.accent2; const flight = (frame % 420) / 420; const [px, py] = route(flight), [qx, qy] = route(Math.min(1, flight + 0.01)); const low = presence("events", "family", "venue") * 90;
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${pal.bg} 0%, ${blend(pal.bg, pal.bg2, 0.6)} 44%, ${pal.bg2} 72%)` }} />
    <Layer>
      <circle cx={mix(300, 780, t)} cy={mix(1210, 1300, t)} r="210" fill={pal.accent3} opacity="0.25" /><circle cx={mix(300, 780, t)} cy={mix(1210, 1300, t)} r="150" fill={pal.accent3} />
      {range(5).map((i) => <At key={i} x={((i * 290 + frame * (0.25 + i * 0.07)) % 1500) - 200} y={[150, 470, 760, 1010, 330][i]} s={0.7 + (i % 3) * 0.28} o={0.62}><Cloud c={pal.surface} /></At>)}
      <Ornament><path d={range(41).map((i) => `${i ? "L" : "M"}${route((i / 40) * flight).map((v) => v.toFixed(1)).join(" ")}`).join("")} fill="none" stroke={pal.accent} strokeWidth="5" strokeDasharray="4 18" strokeLinecap="round" /><At x={px} y={py} r={(Math.atan2(qy - py, qx - px) * 180) / Math.PI}><Plane c={pal.surface} shade={blend(pal.surface, pal.ink, 0.35)} /></At></Ornament>
      <g transform={`translate(0 ${low})`}>
        <path d="M-20 1440Q160 1330 330 1400T640 1440Z" fill={blend(sea, pal.ink, 0.3)} opacity="0.55" /><path d="M560 1440Q800 1350 1100 1430V1450H560Z" fill={blend(sea, pal.ink, 0.2)} opacity="0.5" />
        <path d={wave(1080, 1436, 6, 420, frame * 0.03, 2000)} fill={blend(sea, pal.surface, 0.28)} /><Ornament><At x={mix(1180, -100, t)} y={1476 + Math.sin(frame * 0.05) * 6} r={Math.sin(frame * 0.04) * 3} s={0.9}><Boat pal={pal} /></At></Ornament>
        <path d={wave(1080, 1510, 12, 380, -frame * 0.04, 2000)} fill={blend(sea, pal.surface, 0.12)} /><path d={wave(1080, 1590, 15, 460, frame * 0.045 + 2, 2000)} fill={sea} /><path d={wave(1080, 1680, 15, 520, -frame * 0.04 + 1, 2000)} fill={blend(sea, pal.ink, 0.16)} />
        <path d={wave(1080, 1762 + Math.sin(frame * 0.035) * 14, 14, 640, frame * 0.02, 2000)} fill="#ffffff" opacity="0.8" /><path d={wave(1080, 1782 + Math.sin(frame * 0.035) * 14, 14, 640, frame * 0.02, 2100)} fill={blend(pal.bg2, pal.accent3, 0.22)} />
      </g>
      <Ornament>{[{ x: 40, y: 1950, h: 560, f: false, o: 0 }, { x: -20, y: 1960, h: 390, f: false, o: 2 }, { x: 1050, y: 1960, h: 470, f: true, o: 1 }].map((p) => <At key={p.o} x={p.x} y={p.y} flip={p.f} r={Math.sin(frame * 0.02 + p.o) * 0.8}><Palm h={p.h} trunk={blend(pal.accent, "#4a2c18", 0.68)} leafA={blend(sea, "#12402a", 0.62)} leafB={blend(sea, "#1f5a34", 0.5)} sway={Math.sin(frame * 0.035 + p.o) * 2.4} /></At>)}</Ornament>
    </Layer>
    <Fill style={{ background: `radial-gradient(ellipse 60% 34% at 50% 40%, ${alpha(pal.surface, 0.55)}, transparent)` }} />
  </>;
}
/** The venue card is a real boarding pass whose stub tears away. */
function Pass(_: SceneProps) {
  const c = useCopy(); const { pal } = useInvitation(); const f = useCurrentFrame(); const tear = ramp(f, 62, 92); const W = 860;
  const cell = (k: "date" | "time" | "from" | "to" | "passenger", v: string, w: number, d: number, size = 46) => v ? <div style={{ width: w }}><T size={28} width={w} align="left" caps tracking={0.12} color={pal.muted} delay={d} reveal="fade">{c.t(k)}</T><T size={size} width={w - 16} align="left" bold delay={d + 3} reveal="fade">{v}</T></div> : null;
  const names = `${c.people[0].name} ${c.t("and")} ${c.people[1].name}`;
  return <>
    <Kicker k="saveTheDate" delay={2} color={pal.ink} /><Gap h={30} />
    <Appear delay={4} y={80}><div style={{ width: W, filter: `drop-shadow(0 18px 26px ${alpha(pal.ink, 0.22)})` }}>
      <div style={{ background: pal.surface, borderRadius: "28px 28px 0 0", overflow: "hidden", paddingBottom: 40 }}>
        <div style={{ background: pal.accent, padding: "26px 50px", display: "flex", justifyContent: "space-between", alignItems: "center" }}><T size={46} width={560} align="left" role="display" color={pal.surface} reveal="fade" delay={8}>{names}</T><svg width="110" height="70" viewBox="-70 -50 150 100"><Plane c={pal.surface} shade={blend(pal.surface, pal.accent, 0.4)} /></svg></div>
        <div style={{ padding: "40px 50px 0" }}><T size={28} width={760} align="left" caps tracking={0.12} color={pal.muted} delay={12} reveal="fade">{c.t("venue")}</T><Head size={84} width={760} align="left" maxLines={2} delay={14} lineHeight={1.12}>{c.venue || c.city}</Head>{c.venue && <T size={52} width={760} align="left" delay={22} reveal="fade">{c.city}</T>}<Gap h={40} /><div style={{ display: "flex", gap: 20 }}>{cell("date", c.date ? c.date.full : "", 540, 26, 44)}{cell("time", c.time, 200, 32, 44)}</div></div>
      </div>
      <div style={{ background: pal.surface, borderTop: `5px dotted ${pal.accent3}`, borderRadius: "0 0 28px 28px", padding: "36px 50px 40px", transform: `translateY(${tear * 26}px) rotate(${tear * -2.2}deg)`, transformOrigin: "0 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div>{cell("passenger", c.guest || c.t("honoured"), 460, 36, 46)}{c.rsvp && <><Gap h={12} /><T size={32} width={460} align="left" delay={42} color={pal.muted} reveal="fade">{`${c.t("rsvp")} ${c.rsvp}`}</T></>}</div><svg width="270" height="110">{range(34).map((i) => <rect key={i} x={i * 8} y="0" width={2 + ((i * 7) % 5)} height={110} fill={pal.ink} />)}</svg></div>
      </div>
    </div></Appear>
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "zoom", exit: "left", caps: true, tracking: 0.03, couple: "inline", family: "stacked", events: "cards", venue: "stack", portrait: "polaroid", Divider: DotsDivider },
  Stage, scenes: { venue: Pass }, box: (k) => k === "opening" || k === "couple" || k === "closing" ? { x: 110, y: 340, w: 860, h: 860 } : { x: 100, y: 300, w: 880, h: k === "family" ? 900 : 1080 },
};
