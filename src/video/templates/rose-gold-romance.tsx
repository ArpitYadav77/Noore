import { memo } from "react";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { range } from "../primitives/geometry";
import { DiamondDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { Fill, Layer } from "../primitives/svg";

function Satin({ pal, frame }: { pal: Palette; frame: number }) {
  // Broad folds: each is a slow sine ribbon with a light and a shadow edge.
  return <g>{range(9).map((i) => { const pts = (o: number) => range(9).map((k) => { const y = -60 + k * 255; const x = -260 + i * 190 + o + Math.sin(k * 0.75 + i * 0.8 + frame * 0.009) * 110 + y * 0.12; return [x, y] as const; }); const path = (o: number) => pts(o).map(([x, y], k, a) => k ? `S${x} ${(y - 90).toFixed(0)} ${x.toFixed(0)} ${y}` : `M${a[0][0].toFixed(0)} ${y}`).join(""); return <g key={i} fill="none"><path d={path(0)} stroke={pal.bg2} strokeWidth="120" opacity="0.5" /><path d={path(34)} stroke={blend(pal.bg2, pal.accent, 0.32)} strokeWidth="26" opacity="0.32" /><path d={path(-46)} stroke={pal.accent3} strokeWidth="38" opacity="0.32" /></g>; })}</g>;
}
const Metal = memo(function Metal({ pal }: { pal: Palette }) {
  return <defs><linearGradient id="rg-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={pal.accent2} /><stop offset="0.3" stopColor={pal.accent} /><stop offset="0.5" stopColor={blend(pal.accent2, "#ffffff", 0.6)} /><stop offset="0.7" stopColor={pal.accent} /><stop offset="1" stopColor={blend(pal.accent, pal.ink, 0.3)} /></linearGradient></defs>;
});
function Ring({ cx, cy, r, p, w, turn, half }: { cx: number; cy: number; r: number; p: number; w: number; turn: number; half?: boolean }) {
  return <g transform={`translate(${cx} ${cy}) rotate(${turn})`} fill="none"><path d={half ? `M0 ${-r}A${r} ${r} 0 0 1 ${r} 0` : `M0 ${-r}A${r} ${r} 0 1 1 -0.1 ${-r}`} stroke="url(#rg-m)" strokeWidth={w} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap={p < 1 ? "round" : "butt"} /></g>;
}
function Stage() {
  const pal = usePalette(); const { frame, presence } = useWorld(); const wide = presence("family", "events", "venue"), pair = presence("couple", "closing"); const p1 = ramp(frame, 4, 70), p2 = ramp(frame, 26, 96);
  const r = mix(492, 780, wide); const cy = mix(880, 930, wide); const small = mix(1, 0, wide); const ry = mix(1620, 1632, pair); const s = 118 + pair * 26; const gap = mix(170, s * 0.62, pair);
  return <>
    <Fill style={{ background: `linear-gradient(150deg, ${pal.surface}, ${pal.bg} 40%, ${pal.bg2})` }} />
    {/* Blurred at a quarter size, then enlarged: the same look for a sixteenth of the work. */}
    <div style={{ position: "absolute", width: 270, height: 480, transform: "scale(4)", transformOrigin: "0 0", overflow: "hidden" }}><svg width="270" height="480" viewBox="0 0 1080 1920" style={{ filter: "blur(5.5px)" }}><Satin pal={pal} frame={frame} /></svg></div>
    <Layer><Metal pal={pal} />
      <circle cx="540" cy={cy} r={r - 6} fill={pal.surface} opacity="0.72" /><Ring cx={540} cy={cy} r={r} p={p1} w={13} turn={frame * 0.12} /><circle cx="540" cy={cy} r={r - 26} fill="none" stroke={pal.accent} strokeWidth="1.5" opacity={0.7 * p2} />
      <Ornament><g opacity={small}>
        <Ring cx={540 - gap} cy={ry} r={s} p={p2} w={17} turn={0} /><Ring cx={540 + gap} cy={ry} r={s} p={p2} w={17} turn={90} /><g transform={`translate(${540 - gap} ${ry})`}><Ring cx={0} cy={0} r={s} p={pair} w={17} turn={10} half /></g>
        <g transform={`translate(${540 + gap} ${ry - s - 22}) scale(${p2})`}><path d="M-30 -20L-16 -42H16L30 -20L0 22Z" fill={blend(pal.accent3, "#ffffff", 0.6)} stroke={pal.accent} strokeWidth="3" /><path d="M-30 -20H30M-16 -42L-8 -20L0 22L8 -20L16 -42" stroke={pal.accent} strokeWidth="2" fill="none" /></g>
      </g></Ornament>
      <g fill="none" stroke={alpha(pal.accent, 0.6)}><rect x="40" y="40" width="1000" height="1840" strokeWidth="2" /></g>
    </Layer>
    <Particles kind="sparkle" colors={["#ffffff", pal.accent2]} count={24} />
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "fade", exit: "zoom", head: "ink", couple: "stacked", family: "columns", events: "cards", venue: "calendar", portrait: "circle", Divider: DiamondDivider },
  Stage, box: (k) => k === "opening" || k === "couple" || k === "closing" || k === "portrait" ? { x: 150, y: 540, w: 780, h: 690 } : { x: 100, y: 340, w: 880, h: 1200 },
};
