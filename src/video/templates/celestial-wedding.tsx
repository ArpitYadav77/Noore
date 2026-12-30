import { memo } from "react";
import { random } from "remotion";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { polar, range, starPath } from "../primitives/geometry";
import { SunRays } from "../primitives/objects";
import { StarDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Draw, Fill, Layer } from "../primitives/svg";

const Dial = memo(function Dial({ pal, r, n, major }: { pal: Palette; r: number; n: number; major: number }) {
  return <g stroke={pal.accent} fill="none"><circle r={r} strokeWidth="3" /><circle r={r - 34} strokeWidth="1.4" />{range(n).map((i) => { const a = (i * 360) / n; const m = i % major === 0; const [x1, y1] = polar(0, 0, r, a), [x2, y2] = polar(0, 0, r - (m ? 34 : 15), a); return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} strokeWidth={m ? 3 : 1.4} />; })}{range(n / major).map((i) => { const [x, y] = polar(0, 0, r - 17, ((i + 0.5) * 360 * major) / n); return <circle key={i} cx={x} cy={y} r="3.4" fill={pal.accent} stroke="none" />; })}</g>;
});
const Sun = memo(function Sun({ pal }: { pal: Palette }) { return <g><SunRays r={118} n={16} c={pal.accent} inner={0.62} /><circle r="64" fill={pal.accent2} /><circle r="64" fill="none" stroke={pal.accent} strokeWidth="4" /><g stroke={blend(pal.accent, "#000000", 0.35)} strokeWidth="3.5" fill="none" strokeLinecap="round"><path d="M-30 -8Q-20 -18 -10 -8M10 -8Q20 -18 30 -8M-16 22Q0 34 16 22M0 -6V10" /></g></g>; });
const MoonFace = memo(function MoonFace({ pal }: { pal: Palette }) { return <g><circle r="70" fill={blend(pal.bg2, pal.accent3, 0.4)} /><path d="M22 -66A70 70 0 1 0 22 66A56 56 0 0 1 22 -66Z" fill={blend(pal.accent2, "#ffffff", 0.35)} /><circle r="70" fill="none" stroke={pal.accent} strokeWidth="3" /><path d="M-38 -10Q-30 -18 -22 -10M-34 22Q-24 30 -14 24" stroke={blend(pal.accent, "#000000", 0.3)} strokeWidth="3.5" fill="none" strokeLinecap="round" /></g>; });
function Constellation({ pal, seed, y, p }: { pal: Palette; seed: string; y: number; p: number }) {
  const pts = range(7).map((i) => [90 + i * 150 + (random(seed + i) - 0.5) * 70, y + (random(`${seed}y${i}`) - 0.5) * 190] as const);
  return <g>{pts.slice(1).map(([x, yy], i) => <Draw key={i} d={`M${pts[i][0]} ${pts[i][1]}L${x} ${yy}`} p={Math.max(0, Math.min(1, p * 7 - i))} stroke={pal.accent} strokeWidth={2.2} opacity={0.75} />)}{pts.map(([x, yy], i) => <path key={i} d={starPath(i % 3 ? 13 : 22, 4, 0.2)} transform={`translate(${x} ${yy}) scale(${Math.max(0, Math.min(1, p * 7 - i + 0.6))})`} fill={pal.accent2} />)}</g>;
}
function Stage() {
  const pal = usePalette(); const { frame, index, presence, t, current } = useWorld(); const meet = Math.max(presence("closing"), 0); const age = frame - current.from; const lines = ramp(age, 6, 80, (x) => x) * (current.index ? 1 : ramp(frame, 20, 60));
  // Sun and moon travel opposite arcs and meet at the top on the wedding day.
  const a = mix(-152, 0, ramp(t, 0, 0.84, (x) => x)); const R = 640; const cx = 540, cy = 930; const rad = (a * Math.PI) / 180; const sx = cx + Math.sin(rad) * 562, sy = cy - Math.cos(rad) * R, mx = 2 * cx - sx, my = sy; const show = ramp(frame, 0, 40);
  return <>
    <Fill style={{ background: `radial-gradient(ellipse at 50% 48%, ${pal.bg2}, ${pal.surface} 50%, ${pal.bg})` }} />
    <Particles kind="stars" colors={[pal.accent2, pal.accent, pal.ink]} count={110} />
    <Layer>
      <g transform={`translate(${cx} ${cy})`} opacity="0.62"><g transform={`rotate(${frame * 0.07}) scale(${mix(1.25, 1, show)})`}><Dial pal={pal} r={790} n={180} major={15} /></g><g transform={`rotate(${-frame * 0.1 + index * 12})`} opacity="0.7"><Dial pal={pal} r={R} n={120} major={10} /></g><g opacity="0.24" stroke={pal.accent} fill="none" strokeWidth="2" transform={`rotate(${frame * 0.05})`}>{range(6).map((i) => <ellipse key={i} rx="600" ry="210" transform={`rotate(${i * 30})`} />)}</g></g>
      <circle cx={cx} cy={cy} r="560" fill={alpha(pal.surface, 0.72)} />
      <Ornament><g opacity={1 - Math.min(1, Math.abs((index % 1) - 0.5) < 0.5 && index % 1 > 0.02 && index % 1 < 0.98 ? Math.sin((index % 1) * Math.PI) : 0)}><Constellation pal={pal} seed={`c${current.index}`} y={1690} p={lines} /></g><Constellation pal={pal} seed="top" y={130} p={ramp(frame, 20, 120, (x) => x)} />
        <circle cx={cx} cy={cy - R} r={150 * meet} fill={pal.accent2} opacity={0.18 * meet} />
        <At x={sx} y={sy} s={show * 1.05} r={frame * 0.12}><Sun pal={pal} /></At><At x={mx} y={my} s={show * mix(1, 0.86, meet)}><MoonFace pal={pal} /></At>
      </Ornament>
    </Layer>
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "letters", exit: "zoom", couple: "inline", family: "columns", events: "timeline", venue: "numeral", portrait: "circle", Divider: StarDivider },
  Stage, box: () => ({ x: 130, y: 430, w: 820, h: 1080 }),
};
