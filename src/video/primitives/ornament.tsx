import { memo } from "react";
import { useCurrentFrame } from "remotion";
import { ramp, useInvitation, usePalette } from "../engine/context";
import { petal, polar, range, scallop, starPath } from "./geometry";

export interface MandalaRing { n: number; r: number; h: number; w: number; tip?: number; fill?: string; dots?: number }
/** Radial ornament. Each ring grows in turn as p goes 0 → 1. */
export const Mandala = memo(function Mandala({ size = 400, stroke, fill = "none", sw = 2, p = 1, variant = 0, core = true }: { core?: boolean; size?: number; stroke: string; fill?: string; sw?: number; p?: number; variant?: number }) {
  const R = size / 2;
  const sets: MandalaRing[][] = [
    [{ n: 24, r: 0.78, h: 0.22, w: 0.2, tip: 1, dots: 24 }, { n: 16, r: 0.54, h: 0.26, w: 0.2, tip: 0.6 }, { n: 12, r: 0.3, h: 0.26, w: 0.15, tip: 0.3, dots: 12 }, { n: 8, r: 0.04, h: 0.26, w: 0.12, tip: 1 }],
    [{ n: 32, r: 0.86, h: 0.14, w: 0.13, tip: 0 }, { n: 16, r: 0.58, h: 0.3, w: 0.2, tip: 1, dots: 16 }, { n: 16, r: 0.42, h: 0.18, w: 0.13, tip: 0 }, { n: 8, r: 0.1, h: 0.34, w: 0.2, tip: 1, dots: 8 }],
    [{ n: 12, r: 0.6, h: 0.4, w: 0.34, tip: 1, dots: 12 }, { n: 24, r: 0.46, h: 0.16, w: 0.1, tip: 0.4 }, { n: 12, r: 0.12, h: 0.34, w: 0.16, tip: 0.8 }],
  ];
  const rings = sets[variant % sets.length];
  return (
    <g stroke={stroke} strokeWidth={sw} fill={fill}>
      {rings.map((ring, k) => {
        const q = Math.max(0, Math.min(1, p * rings.length - (rings.length - 1 - k) * 0.8));
        if (!q) return null;
        return (
          <g key={k} opacity={q}>
            <circle r={R * ring.r} fill="none" /><circle r={R * (ring.r + 0.02)} fill="none" strokeWidth={sw * 0.5} />
            {range(ring.n).map((i) => <g key={i} transform={`rotate(${(i * 360) / ring.n}) translate(0 ${-R * ring.r})`}><path d={petal(R * ring.w, R * ring.h * q, ring.tip)} /><path d={petal(R * ring.w * 0.45, R * ring.h * 0.6 * q, ring.tip)} strokeWidth={sw * 0.6} /></g>)}
            {ring.dots ? range(ring.dots).map((i) => { const [x, y] = polar(0, 0, R * (ring.r + ring.h + 0.035), ((i + 0.5) * 360) / ring.dots!); return <circle key={i} cx={x} cy={y} r={sw * 1.7} fill={stroke} stroke="none" />; }) : null}
          </g>
        );
      })}
      {core && <circle r={R * 0.05} fill={stroke} stroke="none" />}
    </g>
  );
});

const Svg = ({ w, h, children }: { w: number; h: number; children: React.ReactNode }) => <svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ overflow: "visible", display: "block", flexShrink: 0 }}>{children}</svg>;
type DP = { width?: number; delay?: number };
const useIn = (delay = 0) => ramp(useCurrentFrame() - delay, 0, 34);
const useColor = () => { const { pal } = useInvitation(); return pal.accent; };

/** Dividers. Each template uses its own, so the same gap never looks the same twice. */
export function LotusDivider({ width = 420, delay = 0 }: DP) { const p = useIn(delay), c = useColor(); const w = (width / 2) * p;
  return <Svg w={width} h={56}><g fill={c} opacity={p}>{[-64, -34, 0, 34, 64].map((a) => <path key={a} transform={`translate(0 16) rotate(${a * p})`} d={petal(17, a ? 34 : 42, 1)} />)}</g><path d={`M46 12H${Math.max(46, w)}M-46 12H${-Math.max(46, w)}`} stroke={c} strokeWidth={2} /><circle cx={w} cy={12} r={5} fill={c} /><circle cx={-w} cy={12} r={5} fill={c} /></Svg>; }
export function DiamondDivider({ width = 380, delay = 0 }: DP) { const p = useIn(delay), c = useColor(); const w = (width / 2) * p;
  return <Svg w={width} h={36}><path d={`M26 0H${Math.max(26, w)}M-26 0H${-Math.max(26, w)}`} stroke={c} strokeWidth={2} /><path d="M0 -13L13 0L0 13L-13 0Z" fill={c} transform={`rotate(${(1 - p) * 90}) scale(${p})`} /><path d="M0 -21L21 0L0 21L-21 0Z" fill="none" stroke={c} strokeWidth={1.5} transform={`scale(${p})`} /></Svg>; }
export function LineDivider({ width = 220, delay = 0 }: DP) { const p = useIn(delay), c = useColor(); const { align } = useInvitation();
  return <div style={{ width, height: 2, margin: "14px 0", background: c, transform: `scaleX(${p})`, transformOrigin: align === "left" ? "left" : align === "right" ? "right" : "center" }} />; }
export function SprigDivider({ width = 320, delay = 0 }: DP) { const p = useIn(delay); const pal = usePalette(); const w = width / 2;
  return <Svg w={width} h={50}>{[1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d={`M14 0Q${w * 0.5} -18 ${w * p} 0`} fill="none" stroke={pal.accent3} strokeWidth={2.5} />{range(6).map((i) => { const t = (i + 1) / 7; const q = Math.max(0, Math.min(1, p * 2 - t)); return <ellipse key={i} cx={w * t} cy={(i % 2 ? 9 : -23) * (1 - t * 0.6)} rx={13 * q} ry={5 * q} transform={`rotate(${i % 2 ? 28 : -28} ${w * t} ${-8})`} fill={pal.accent3} />; })}</g>)}<circle r={7 * p} fill={pal.accent} /></Svg>; }
export function DotsDivider({ width = 240, delay = 0 }: DP) { const p = useIn(delay), pal = usePalette(); const n = 9;
  return <Svg w={width} h={40}>{range(n).map((i) => { const k = Math.abs(i - 4); const q = Math.max(0, Math.min(1, p * 2 - k * 0.22)); return <circle key={i} cx={((i - 4) * width) / (n + 1)} cy={0} r={(10 - k * 1.7) * q} fill={i % 2 ? pal.accent2 : pal.accent} />; })}</Svg>; }
export function StarDivider({ width = 360, delay = 0 }: DP) { const p = useIn(delay), c = useColor(); const w = (width / 2) * p;
  return <Svg w={width} h={50}><path d={starPath(24, 4)} fill={c} transform={`scale(${p}) rotate(${(1 - p) * 90})`} />{[1, -1].map((s) => <g key={s}><path d={`M${s * 38} 0H${s * Math.max(38, w)}`} stroke={c} strokeWidth={1.5} opacity={0.7} /><circle cx={s * Math.max(38, w)} cy={0} r={4} fill={c} /></g>)}</Svg>; }
export function BlockDivider({ width = 150, delay = 0 }: DP) { const p = useIn(delay), pal = usePalette(); const cs = [pal.accent, pal.accent2, pal.accent3];
  return <div style={{ display: "flex", margin: "16px 0" }}>{cs.map((c, i) => <div key={c} style={{ width: width / 3, height: width / 3, background: c, borderRadius: i === 1 ? "50%" : i === 0 ? "0 100% 0 0" : "100% 0 0 0", transform: `scale(${Math.max(0, Math.min(1, p * 1.8 - i * 0.3))})` }} />)}</div>; }
export function FlourishDivider({ width = 360, delay = 0 }: DP) { const p = useIn(delay), c = useColor(); const w = width / 2;
  return <Svg w={width} h={60}>{[1, -1].map((s) => <path key={s} transform={`scale(${s} 1)`} d={`M0 0C${w * 0.2} -34 ${w * 0.42} -26 ${w * 0.4} -4C${w * 0.38} 14 ${w * 0.24} 10 ${w * 0.28} -4C${w * 0.34} -22 ${w * 0.7} 18 ${w} 0`} fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />)}<circle r={5 * p} fill={c} /></Svg>; }

/** Thin double rule with notched corners. */
export function NotchFrame({ x, y, w, h, c, notch = 46, p = 1, sw = 3 }: { x: number; y: number; w: number; h: number; c: string; notch?: number; p?: number; sw?: number }) {
  const path = (i: number, n: number) => `M${x + i + n} ${y + i}H${x + w - i - n}A${n} ${n} 0 0 0 ${x + w - i} ${y + i + n}V${y + h - i - n}A${n} ${n} 0 0 0 ${x + w - i - n} ${y + h - i}H${x + i + n}A${n} ${n} 0 0 0 ${x + i} ${y + h - i - n}V${y + i + n}A${n} ${n} 0 0 0 ${x + i + n} ${y + i}Z`;
  return <g fill="none" stroke={c} pathLength={1}><path d={path(0, notch)} strokeWidth={sw} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} /><path d={path(16, notch)} strokeWidth={sw * 0.45} opacity={p} /></g>;
}

/** Carved lattice. A real tiled path, so it can be used as a mask or a light pattern. */
export const Jaali = memo(function Jaali({ id, x, y, w, h, c, bg, size = 72, sw = 7, clip }: { id: string; x: number; y: number; w: number; h: number; c: string; bg?: string; size?: number; sw?: number; clip?: string }) {
  const s = size; const star = scallop(s * 0.34, 8, 0.1, s / 2, s / 2);
  return (
    <g clipPath={clip}>
      <defs><pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse" x={x} y={y}><g fill="none" stroke={c} strokeWidth={sw}><path d={star} /><path d={`M0 0L${s * 0.27} ${s * 0.27}M${s} 0L${s * 0.73} ${s * 0.27}M0 ${s}L${s * 0.27} ${s * 0.73}M${s} ${s}L${s * 0.73} ${s * 0.73}M${s / 2} 0V${s * 0.16}M${s / 2} ${s}V${s * 0.84}M0 ${s / 2}H${s * 0.16}M${s} ${s / 2}H${s * 0.84}`} /></g></pattern></defs>
      {bg && <rect x={x} y={y} width={w} height={h} fill={bg} />}
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
    </g>
  );
});
