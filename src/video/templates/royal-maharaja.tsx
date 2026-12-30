import { memo } from "react";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, ramp, easeInOut, Ornament, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { archPath, petal, range } from "../primitives/geometry";
import { Chandelier, Diya } from "../primitives/objects";
import { LotusDivider, Mandala } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

const ARCH = archPath(84, 120, 912, 1640, 470, 5);
const Wall = memo(function Wall({ pal }: { pal: Palette }) {
  return (
    <Layer>
      <defs>
        <radialGradient id="rm-hall" cx="50%" cy="34%" r="70%"><stop offset="0" stopColor={blend(pal.bg2, pal.accent, 0.16)} /><stop offset="0.5" stopColor={pal.surface} /><stop offset="1" stopColor={pal.bg} /></radialGradient>
        <linearGradient id="rm-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={pal.accent2} /><stop offset="0.45" stopColor={pal.accent} /><stop offset="0.6" stopColor={pal.accent2} /><stop offset="1" stopColor={blend(pal.accent, "#000000", 0.3)} /></linearGradient>
        <pattern id="rm-buti" width="90" height="104" patternUnits="userSpaceOnUse"><g fill={pal.accent} opacity="0.2"><g transform="translate(45 60)"><path d={petal(16, 32, 1)} /><path d={petal(12, 24, 1)} transform="rotate(48)" /><path d={petal(12, 24, 1)} transform="rotate(-48)" /></g><circle cx="0" cy="8" r="3" /><circle cx="90" cy="8" r="3" /></g></pattern>
      </defs>
      <rect width="1080" height="1920" fill="url(#rm-hall)" />
      <path fillRule="evenodd" d={`M0 0H1080V1920H0Z${ARCH}`} fill={pal.bg2} /><path fillRule="evenodd" d={`M0 0H1080V1920H0Z${ARCH}`} fill="url(#rm-buti)" />
      <path d={archPath(56, 84, 968, 1704, 490, 5)} fill="none" stroke="url(#rm-gold)" strokeWidth="4" /><path d={ARCH} fill="none" stroke="url(#rm-gold)" strokeWidth="16" /><path d={archPath(108, 152, 864, 1590, 446, 5)} fill="none" stroke={pal.accent} strokeWidth="2.5" opacity="0.7" />
      <rect x="22" y="22" width="1036" height="1876" fill="none" stroke="url(#rm-gold)" strokeWidth="6" />
      {[150, 930].map((x) => <At key={x} x={x} y={150}><Mandala size={210} stroke={pal.accent} fill={alpha(pal.bg, 0.7)} sw={2} variant={1} /></At>)}
      <rect x="0" y="1756" width="1080" height="164" fill={pal.bg} /><rect x="0" y="1756" width="1080" height="8" fill="url(#rm-gold)" />
      {range(9).map((i) => <At key={i} x={60 + i * 120} y={1880}><path d={petal(70, 86, 1)} fill={pal.bg2} stroke={pal.accent} strokeWidth="2.5" /><path d={petal(34, 48, 1)} fill={pal.accent} opacity="0.55" /></At>)}
    </Layer>
  );
});
const Door = memo(function Door({ pal, flip }: { pal: Palette; flip?: boolean }) {
  const wood = blend(pal.bg2, "#5a2a12", 0.45);
  return (
    <svg width="460" height="1660" viewBox="0 0 460 1660" style={{ display: "block", transform: flip ? "scaleX(-1)" : undefined }}>
      <rect width="460" height="1660" fill={wood} /><rect width="460" height="1660" fill="none" stroke={pal.accent} strokeWidth="12" /><rect x="438" width="22" height="1660" fill={pal.accent} />
      {range(4).map((r) => <g key={r} transform={`translate(36 ${36 + r * 402})`}><rect width="384" height="372" fill={blend(wood, "#000000", 0.24)} stroke={pal.accent} strokeWidth="5" /><rect x="18" y="18" width="348" height="336" fill="none" stroke={pal.accent} strokeWidth="1.5" /><g transform="translate(192 186)"><Mandala size={290} stroke={pal.accent} fill={wood} sw={2.6} variant={r % 3} /></g></g>)}
      {range(5).map((r) => <g key={r}>{range(6).map((i) => <circle key={i} cx={40 + i * 76} cy={18 + r * 405} r="9" fill={pal.accent2} />)}</g>)}
      <g transform="translate(412 860)"><circle r="26" fill={pal.accent2} /><circle r="48" cy="44" fill="none" stroke={pal.accent2} strokeWidth="11" /></g>
    </svg>
  );
});
function Stage() {
  const pal = usePalette(); const { frame, index } = useWorld(); const sway = Math.sin(frame * 0.03) * 1.6; const flick = Math.sin(frame * 0.4) * 0.5 + 0.5;
  return <>
    <Fill style={{ transform: `scale(${1 + Math.sin(index) * 0.006})` }}><Wall pal={pal} /></Fill>
    <Layer><At x={540} y={760} o={0.13} r={frame * 0.05}><Mandala size={940} stroke={pal.accent} sw={2.4} core={false} /></At></Layer>
    <Ornament><Layer>
      <g transform={`translate(540 128) rotate(${sway}) scale(0.92)`}><Chandelier c={pal.accent} light={pal.ink} glow={pal.accent2} drop={130} flick={flick} /></g>
      {[210, 340, 740, 870].map((x, i) => <At key={x} x={x} y={1716}><Diya s={i % 3 ? 74 : 92} clay={pal.accent3} trim={pal.accent2} flame={pal.accent2} core="#fff7dc" flick={Math.sin(frame * 0.35 + i * 2)} /></At>)}
    </Layer></Ornament>
    <Particles kind="dust" colors={[pal.accent, pal.accent2]} count={56} />
  </>;
}
function Front() {
  const pal = usePalette(); const { frame } = useWorld(); const p = ramp(frame, 14, 74, easeInOut); if (p >= 1) return null;
  return <Fill style={{ perspective: 1900, opacity: mix(1, 0, ramp(frame, 62, 74)) }}>
    <Fill><div style={{ position: "absolute", left: 540 - 6, top: 110, width: 12, height: 1660, background: pal.accent2, opacity: 1 - p, boxShadow: `0 0 ${80 * p + 10}px ${40 * p}px ${alpha(pal.accent2, 0.7)}` }} /></Fill>
    <div style={{ position: "absolute", left: 80, top: 110, transformOrigin: "left center", transform: `rotateY(${p * -98}deg)` }}><Door pal={pal} /></div>
    <div style={{ position: "absolute", left: 540, top: 110, transformOrigin: "right center", transform: `rotateY(${p * 98}deg)` }}><Door pal={pal} flip /></div>
  </Fill>;
}
export const art: TemplateArt = {
  theme: { reveal: "fade", exit: "zoom", foil: true, scale: 0.94, couple: "stacked", family: "stacked", events: "list", venue: "triptych", portrait: "arch", Divider: LotusDivider },
  Stage, Front, box: () => ({ x: 130, y: 500, w: 820, h: 1130 }),
};
