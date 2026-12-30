import { memo } from "react";
import type { Palette } from "../../lib/types";
import { blend, mix, Ornament, ramp, easeInOut, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { range } from "../primitives/geometry";
import { DiamondDivider } from "../primitives/ornament";
import { At, Fill, Layer } from "../primitives/svg";

const Shirt = memo(function Shirt({ pal }: { pal: Palette }) {
  return <Layer><rect width="1080" height="1920" fill={pal.surface} />{range(26).map((i) => <g key={i}><path d={`M${i * 43} 0V1920`} stroke={blend(pal.surface, pal.ink, 0.07)} strokeWidth="2" /><path d={`M${i * 43 + 5} 0V1920`} stroke={blend(pal.surface, pal.ink, 0.03)} strokeWidth="6" /></g>)}</Layer>;
});
/** Left half of the jacket. Mirrored for the right. Origin sits on the centre line. */
const Jacket = memo(function Jacket({ pal, square }: { pal: Palette; square?: boolean }) {
  const satin = blend(pal.bg2, "#ffffff", 0.07);
  return <g>
    <path d="M-1400 -60H-430C-420 420 -300 1060 0 1640V2100H-1400Z" fill={pal.bg} />
    <path d="M-430 -60C-420 420 -300 1060 0 1640L-16 1668C-190 1420 -330 1120 -420 800L-560 780L-500 660L-640 540C-640 300 -610 100 -590 -60Z" fill="#000000" opacity="0.35" transform="translate(-8 14)" />
    <path d="M-430 -60C-420 420 -300 1060 0 1640C-190 1420 -330 1120 -412 790L-548 760L-486 650L-620 530C-628 300 -604 100 -580 -60Z" fill="url(#bt-satin)" /><path d="M-430 -60C-420 420 -300 1060 0 1640" fill="none" stroke={satin} strokeWidth="5" />
    {square && <g transform="translate(-462 1190) scale(0.82)"><path d="M-10 0L18 -92L58 -34L92 -112L124 -26L156 -72L168 0Z" fill={pal.accent2} /><path d="M58 -34L70 0M124 -26L112 0" stroke={blend(pal.accent2, "#000000", 0.3)} strokeWidth="4" /><path d="M-20 0H178V12H-20Z" fill={blend(pal.bg, "#ffffff", 0.1)} /></g>}
  </g>;
});
const Bow = memo(function Bow({ pal }: { pal: Palette }) {
  const hi = blend(pal.bg2, "#ffffff", 0.16);
  return <g>{[1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d="M18 -26C90 -84 170 -108 236 -92C252 -30 252 40 236 96C170 110 90 84 18 28Z" fill="url(#bt-satin)" stroke={pal.bg} strokeWidth="4" /><path d="M24 -8C80 -30 130 -46 200 -50M24 8C80 26 130 40 200 48" stroke={hi} strokeWidth="4" fill="none" opacity="0.7" /></g>)}<rect x="-36" y="-42" width="72" height="84" rx="14" fill={pal.bg2} stroke={pal.bg} strokeWidth="4" /><path d="M-14 -38V38M12 -38V38" stroke={hi} strokeWidth="3" opacity="0.6" /></g>;
});
function Stage() {
  const pal = usePalette(); const { frame, presence, index } = useWorld(); const open = ramp(frame, 8, 62, easeInOut); const wide = presence("family", "events", "venue", "portrait"); const x = mix(-430, mix(56, 150, wide), open);
  const tilt = (1 - ramp(frame, 40, 84)) * 90 + Math.sin(index * Math.PI) * 14;
  return <>
    <Shirt pal={pal} />
    <Layer>
      <defs><linearGradient id="bt-satin" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stopColor={pal.bg} /><stop offset="0.45" stopColor={pal.bg2} /><stop offset="0.6" stopColor={blend(pal.bg2, "#ffffff", 0.14)} /><stop offset="1" stopColor={pal.bg} /></linearGradient></defs>
      {[1500, 1660, 1820].map((y) => <g key={y}><circle cx="540" cy={y} r="19" fill={pal.bg} /><circle cx="534" cy={y - 6} r="6" fill={pal.accent3} /></g>)}
      <g transform={`translate(${540 - x} 0)`}><Jacket pal={pal} square /></g><g transform={`translate(${540 + x} 0) scale(-1 1)`}><Jacket pal={pal} /></g>
      <Ornament><path d={`M${540 - 250} -10L540 176L${540 + 250} -10Z`} fill={blend(pal.surface, pal.ink, 0.05)} /><path d="M290 -10L500 210L540 150L580 210L790 -10L760 -10L540 130L320 -10Z" fill={pal.surface} stroke={blend(pal.surface, pal.ink, 0.18)} strokeWidth="3" /><At x={540} y={184} r={tilt} s={0.96}><Bow pal={pal} /></At></Ornament>
    </Layer>
  </>;
}
void Fill;
export const art: TemplateArt = {
  theme: { reveal: "rise", exit: "fade", head: "ink", couple: "inline", family: "stacked", events: "table", venue: "stack", portrait: "oval", Divider: DiamondDivider },
  Stage, box: (k) => k === "opening" ? { x: 200, y: 360, w: 680, h: 800 } : k === "couple" || k === "closing" ? { x: 215, y: 350, w: 650, h: 690 } : k === "events" ? { x: 215, y: 330, w: 650, h: 900 } : { x: 170, y: 340, w: 740, h: 960 },
};
