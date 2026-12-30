import { alpha, mix, Ornament, ramp, useInvitation, useWorld, type TemplateArt } from "../engine/context";
import { fontStack } from "../engine/fonts";
import { LineDivider } from "../primitives/ornament";
import { Fill, Layer } from "../primitives/svg";
import { useCopy } from "../scenes/copy";

function Initial({ ch, x, y, size, o }: { ch: string; x: number; y: number; size: number; o: number }) {
  const { fonts, pal } = useInvitation();
  return <div style={{ position: "absolute", left: x, top: y, fontFamily: fontStack(fonts.display), fontSize: size, lineHeight: 1, color: pal.accent3, opacity: o, whiteSpace: "nowrap" }}>{ch}</div>;
}
function Stage() {
  const { pal } = useInvitation(); const { frame, index } = useWorld(); const c = useCopy();
  const odd = 1 - Math.abs(1 - (index % 2)); const even = 1 - odd; const drift = frame * 0.09;
  // The rule moves between resting places as the scenes turn.
  const stops = [[960, 180, 1160], [960, 1180, 460], [960, 760, 980], [120, 150, 250], [960, 180, 700], [120, 1560, 240], [540, 1480, 300], [960, 200, 800]];
  const i = Math.floor(index), f = index - i; const a = stops[i % stops.length], b = stops[(i + 1) % stops.length]; const [x, y, h] = a.map((v, k) => mix(v, b[k], f)); const grow = ramp(frame, 4, 50);
  return <>
    <Fill style={{ background: `linear-gradient(160deg, ${pal.surface}, ${pal.bg} 45%, ${pal.bg2})` }} />
    <Ornament>
      <Initial ch={c.initials[0]} x={300 - drift} y={880} size={1500} o={0.42 * even * grow} />
      <Initial ch={c.initials[1]} x={-330 + drift} y={-330} size={1500} o={0.42 * odd} />
    </Ornament>
    <Layer><path d={`M${x} ${y}V${y + h * grow}`} stroke={pal.accent} strokeWidth="3" /><circle cx={x} cy={y + h * grow} r="8" fill={pal.accent} /><rect x="44" y="44" width="992" height="1832" fill="none" stroke={alpha(pal.accent, 0.4)} strokeWidth="1.5" /></Layer>
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "rise", exit: "blur", head: "ink", couple: "tall", family: "stacked", events: "table", venue: "numeral", portrait: "square", Divider: LineDivider },
  Stage, box: (k) => ({ x: 120, y: 200, w: 820, h: 1480, v: k === "couple" ? "end" : k === "opening" ? "start" : "center" }),
};
