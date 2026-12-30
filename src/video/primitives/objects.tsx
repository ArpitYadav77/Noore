import { memo } from "react";
import { blend } from "../engine/context";
import { archPath, domePath, petal, pointedArch, polar, range, scallop, starPath } from "./geometry";

export const Diya = memo(function Diya({ s = 100, clay, trim, flame, core, flick = 0 }: { s?: number; clay: string; trim: string; flame: string; core: string; flick?: number }) {
  const h = s * (0.62 + flick * 0.08);
  return (
    <g>
      <circle cy={-s * 0.55} r={s * (0.8 + flick * 0.06)} fill={flame} opacity={0.13} /><circle cy={-s * 0.5} r={s * 0.48} fill={flame} opacity={0.16} />
      <g transform={`translate(0 ${-s * 0.13}) rotate(${flick * 5})`}><path d={`M0 0C${-s * 0.24} ${-h * 0.3} ${-s * 0.08} ${-h * 0.6} 0 ${-h}C${s * 0.08} ${-h * 0.6} ${s * 0.24} ${-h * 0.3} 0 0Z`} fill={flame} /><path d={`M0 0C${-s * 0.11} ${-h * 0.2} ${-s * 0.04} ${-h * 0.36} 0 ${-h * 0.56}C${s * 0.04} ${-h * 0.36} ${s * 0.11} ${-h * 0.2} 0 0Z`} fill={core} /></g>
      <path d={`M${-s * 0.56} ${-s * 0.16}Q0 ${s * 0.02} ${s * 0.56} ${-s * 0.16}Q${s * 0.44} ${s * 0.27} 0 ${s * 0.29}Q${-s * 0.44} ${s * 0.27} ${-s * 0.56} ${-s * 0.16}Z`} fill={clay} />
      <path d={`M${-s * 0.56} ${-s * 0.16}Q0 ${s * 0.04} ${s * 0.56} ${-s * 0.16}Q0 ${-s * 0.2} ${-s * 0.56} ${-s * 0.16}Z`} fill={blend(clay, "#000000", 0.25)} />
      {range(7).map((i) => { const x = (i - 3) * s * 0.12; return <circle key={i} cx={x} cy={s * 0.1 - Math.abs(i - 3) * s * 0.02} r={s * 0.025} fill={trim} />; })}
    </g>
  );
});

/** Temple bell hanging from (0,0). */
export const Bell = memo(function Bell({ rope = 300, s = 120, metal, light, dark, swing = 0 }: { rope?: number; s?: number; metal: string; light: string; dark: string; swing?: number }) {
  return (
    <g transform={`rotate(${swing})`}>
      {range(Math.ceil(rope / 26)).map((i) => <ellipse key={i} cy={i * 26 + 13} rx={5} ry={13} fill="none" stroke={metal} strokeWidth={3.5} />)}
      <g transform={`translate(0 ${rope})`}>
        <circle cx={-swing * 1.6} cy={s * 1.13} r={s * 0.12} fill={dark} />
        <circle r={s * 0.1} cy={0} fill={metal} />
        <path d={`M${-s * 0.16} ${s * 0.1}C${-s * 0.42} ${s * 0.18} ${-s * 0.36} ${s * 0.66} ${-s * 0.58} ${s}H${s * 0.58}C${s * 0.36} ${s * 0.66} ${s * 0.42} ${s * 0.18} ${s * 0.16} ${s * 0.1}Z`} fill={metal} />
        <path d={`M${-s * 0.13} ${s * 0.15}C${-s * 0.3} ${s * 0.24} ${-s * 0.25} ${s * 0.66} ${-s * 0.4} ${s * 0.94}H${-s * 0.22}C${-s * 0.12} ${s * 0.6} ${-s * 0.16} ${s * 0.3} ${-s * 0.02} ${s * 0.15}Z`} fill={light} opacity={0.65} />
        <path d={`M${-s * 0.62} ${s}Q0 ${s * 1.12} ${s * 0.62} ${s}V${s * 0.93}Q0 ${s * 1.04} ${-s * 0.62} ${s * 0.93}Z`} fill={dark} /><path d={`M${-s * 0.4} ${s * 0.6}Q0 ${s * 0.7} ${s * 0.4} ${s * 0.6}`} stroke={dark} strokeWidth={s * 0.03} fill="none" />
      </g>
    </g>
  );
});

export const Lantern = memo(function Lantern({ s = 60, glow, paper }: { s?: number; glow: string; paper: string }) {
  return <g><ellipse rx={s * 1.7} ry={s * 1.9} fill={glow} opacity={0.12} /><ellipse rx={s * 1.05} ry={s * 1.25} fill={glow} opacity={0.17} /><path d={`M${-s * 0.42} ${-s * 0.78}Q0 ${-s * 0.98} ${s * 0.42} ${-s * 0.78}L${s * 0.6} ${s * 0.1}L${s * 0.38} ${s * 0.72}H${-s * 0.38}L${-s * 0.6} ${s * 0.1}Z`} fill={paper} /><path d={`M${-s * 0.6} ${s * 0.1}L${-s * 0.38} ${s * 0.72}H${s * 0.38}L${s * 0.6} ${s * 0.1}Q0 ${-s * 0.35} ${-s * 0.6} ${s * 0.1}Z`} fill={glow} /><path d={`M0 ${-s * 0.88}V${s * 0.72}M${-s * 0.24} ${-s * 0.85}L${-s * 0.2} ${s * 0.72}M${s * 0.24} ${-s * 0.85}L${s * 0.2} ${s * 0.72}`} stroke={glow} strokeWidth={s * 0.025} opacity={0.7} /></g>;
});

export const Kalash = memo(function Kalash({ s = 260, metal, light, dark, leafC, husk, red }: { s?: number; metal: string; light: string; dark: string; leafC: string; husk: string; red: string }) {
  return (
    <g transform={`scale(${s / 260})`}>
      {[-66, -40, -14, 14, 40, 66].map((a) => <g key={a} transform={`translate(0 -150) rotate(${a})`}><path d={petal(62, 150, 0.9)} fill={a % 4 ? leafC : blend(leafC, "#000000", 0.14)} /><path d="M0 -20V-128" stroke={blend(leafC, "#ffffff", 0.35)} strokeWidth={2.5} /></g>)}
      <ellipse cy={-196} rx={56} ry={62} fill={husk} /><path d="M-22 -250Q0 -310 22 -250Q0 -238 -22 -250Z" fill={blend(husk, "#000000", 0.22)} /><path d="M-52 -206Q0 -176 52 -206" stroke={red} strokeWidth={7} fill="none" />
      <path d="M-62 -152H62L48 -122C132 -104 146 6 62 46H-62C-146 6 -132 -104 -48 -122Z" fill={metal} />
      <path d="M-84 -78C-118 -40 -104 8 -62 34C-84 0 -90 -40 -62 -84Z" fill={light} opacity={0.75} />
      <rect x={-74} y={-162} width={148} height={16} rx={8} fill={light} /><path d="M-62 46H62L78 66H-78Z" fill={dark} />
      <path d="M-104 -34Q0 6 104 -34" stroke={red} strokeWidth={9} fill="none" /><path d="M-106 -50Q0 -10 106 -50" stroke={dark} strokeWidth={3} fill="none" />
      <g transform="translate(0 -58)" fill={red}>{range(8).map((i) => <path key={i} transform={`rotate(${i * 45})`} d={petal(13, 25, 0.8)} />)}</g>
    </g>
  );
});

/** Small domed pavilion standing on (0,0). */
export const Chhatri = memo(function Chhatri({ w = 120, h = 220, wall, dome, line, lit }: { w?: number; h?: number; wall: string; dome: string; line: string; lit?: string }) {
  const c = h * 0.45;
  return <g>
    <rect x={-w * 0.42} y={-c} width={w * 0.84} height={c} fill={lit ?? line} opacity={lit ? 1 : 0.35} />
    {[-0.42, -0.14, 0.09, 0.35].map((k) => <rect key={k} x={w * k} y={-c} width={w * 0.07} height={c} fill={wall} />)}
    <rect x={-w * 0.56} y={-c - h * 0.05} width={w * 1.12} height={h * 0.06} fill={wall} /><rect x={-w * 0.5} y={-h * 0.05} width={w} height={h * 0.05} fill={wall} />
    <path d={domePath(0, -c - h * 0.05, w * 0.9, h * 0.38)} fill={dome} /><path d={`M0 ${-c - h * 0.42}V${-h}`} stroke={line} strokeWidth={w * 0.03} /><circle cy={-c - h * 0.46} r={w * 0.045} fill={line} />
  </g>;
});

/** Lake palace, 1000 wide, standing on (0,0) centre. lit 0..1 switches windows on from the middle out. */
export const Palace = memo(function Palace({ wall, shade, dome, line, light, lit = 1 }: { wall: string; shade: string; dome: string; line: string; light: string; lit?: number }) {
  const win = (x: number, y: number, w: number, h: number, i: string) => { const on = Math.abs(x) / 520 < lit * 1.15; return <path key={i} d={pointedArch(x - w / 2, y - h, w, h, h * 0.42)} fill={on ? light : shade} />; };
  return (
    <g>
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 452} -150)`}><Chhatri w={86} h={190} wall={wall} dome={dome} line={line} lit={lit > 0.8 ? light : shade} /></g>)}
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 262} -236)`}><Chhatri w={112} h={236} wall={wall} dome={dome} line={line} lit={lit > 0.5 ? light : shade} /></g>)}
      <rect x={-500} y={-156} width={1000} height={156} fill={wall} /><rect x={-330} y={-244} width={660} height={244} fill={wall} /><rect x={-170} y={-344} width={340} height={344} fill={wall} />
      <path d={domePath(0, -366, 250, 210)} fill={dome} /><rect x={-122} y={-372} width={244} height={30} fill={shade} /><path d="M0 -570V-640" stroke={line} strokeWidth={6} /><circle cy={-590} r={10} fill={line} /><circle cy={-612} r={6} fill={line} />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 150} -344)`}><Chhatri w={56} h={124} wall={wall} dome={dome} line={line} lit={lit > 0.3 ? light : shade} /></g>)}
      <g fill={shade}><rect x={-512} y={-166} width={1024} height={14} /><rect x={-340} y={-254} width={680} height={14} /><rect x={-178} y={-354} width={356} height={12} /></g>
      <path d={archPath(-62, -190, 124, 190, 80, 3)} fill={lit > 0.05 ? light : shade} /><path d={archPath(-62, -190, 124, 190, 80, 3)} fill="none" stroke={line} strokeWidth={5} />
      {range(9).flatMap((i) => { const x = 112 + i * 45; return x < 490 ? [win(x, -26, 27, 88, `a${i}`), win(-x, -26, 27, 88, `b${i}`)] : []; })}
      {range(5).flatMap((i) => { const x = 100 + i * 48; return x < 320 ? [win(x, -168, 25, 56, `c${i}`), win(-x, -168, 25, 56, `d${i}`)] : []; })}
      {[-110, -55, 0, 55, 110].map((x, i) => win(x, -268, 27, 58, `e${i}`))}
    </g>
  );
});

/** Caparisoned elephant facing right, standing on y=0. step drives the walk. */
export function Elephant({ skin, shade, cloth, trim, gold, line, step = 0 }: { skin: string; shade: string; cloth: string; trim: string; gold: string; line: string; step?: number }) {
  const swing = Math.sin(step) * 9; const bob = Math.abs(Math.cos(step)) * 5;
  const leg = (x: number, a: number, c: string) => <g transform={`translate(${x} -190) rotate(${a})`}><path d="M-38 -20H38L33 150Q34 186 40 190H-36Q-32 170 -34 150Z" fill={c} /><rect x={-36} y={138} width={70} height={13} fill={gold} rx={5} />{[-22, 0, 22].map((k) => <circle key={k} cx={k} cy={183} r={6} fill={trim} />)}</g>;
  return (
    <g>
      <g>{leg(-122, -swing, shade)}{leg(118, swing, shade)}</g>
      <g transform={`translate(0 ${-bob})`}>
        <path d="M-222 -330Q-262 -250 -238 -170" stroke={skin} strokeWidth={12} fill="none" strokeLinecap="round" /><circle cx={-238} cy={-166} r={12} fill={line} />
        <path d="M-226 -300C-232 -420 -130 -452 -10 -446C100 -442 176 -420 176 -300C176 -200 120 -158 0 -158C-150 -158 -222 -190 -226 -300Z" fill={skin} />
      </g>
      <g>{leg(-160, swing, skin)}{leg(82, -swing, skin)}</g>
      <g transform={`translate(0 ${-bob})`}>
        <path d="M-150 -446Q-20 -470 104 -440L116 -236Q0 -196 -160 -232Z" fill={cloth} /><path d="M-160 -232Q0 -196 116 -236L114 -262Q0 -222 -158 -258Z" fill={trim} />
        {range(12).map((i) => { const x = -152 + i * 24; const y = -231 + Math.sin((i / 11) * Math.PI) * 19; return <g key={i}><path d={`M${x} ${y}v14`} stroke={gold} strokeWidth={4} /><circle cx={x} cy={y + 19} r={7} fill={gold} /></g>; })}
        <g transform="translate(-22 -342)"><path d={scallop(58, 12, 0.13)} fill={gold} /><path d={scallop(42, 10, 0.13)} fill={trim} />{range(8).map((i) => <path key={i} transform={`rotate(${i * 45})`} d={petal(17, 32, 0.8)} fill={gold} />)}</g>
        {[[-108, -400], [66, -396], [-108, -292], [66, -290]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y})`} d={starPath(17, 4, 0.4)} fill={gold} />)}
        <g transform="translate(-20 -448)"><path d="M-84 0L-72 -50H72L84 0Z" fill={trim} /><path d="M-84 0H84V-12H-82Z" fill={gold} /><path d="M-64 -50V-150M64 -50V-150M-22 -50V-150M22 -50V-150" stroke={gold} strokeWidth={8} /><path d={domePath(0, -148, 196, 104)} fill={cloth} /><rect x={-88} y={-158} width={176} height={16} rx={4} fill={gold} />{range(9).map((i) => <circle key={i} cx={-80 + i * 20} cy={-136} r={6} fill={trim} />)}<path d="M0 -250V-290" stroke={gold} strokeWidth={6} /><circle cy={-256} r={9} fill={gold} /></g>
        <g transform={`rotate(${Math.sin(step * 0.5) * 2} 180 -350)`}>
          <path d="M262 -298C300 -270 304 -200 288 -140C280 -108 300 -86 326 -100" stroke={skin} strokeWidth={46} fill="none" strokeLinecap="round" /><path d="M262 -298C292 -262 294 -200 280 -146" stroke={shade} strokeWidth={5} fill="none" opacity={0.5} strokeDasharray="4 16" />
          <path d="M244 -272Q306 -236 338 -262" stroke="#fff8ea" strokeWidth={17} fill="none" strokeLinecap="round" /><rect x={262} y={-268} width={16} height={26} fill={gold} transform="rotate(20 270 -255)" />
          <path d="M130 -372C132 -452 230 -468 272 -406C300 -362 292 -300 262 -276C214 -244 136 -270 130 -372Z" fill={skin} />
          <path d="M206 -452Q262 -444 284 -382L250 -340Q222 -390 206 -452Z" fill={cloth} /><path d="M206 -452Q222 -390 250 -340" stroke={gold} strokeWidth={6} fill="none" /><circle cx={250} cy={-394} r={11} fill={gold} />
          <path d="M150 -410C84 -408 78 -290 128 -246C176 -254 206 -300 200 -368Q184 -408 150 -410Z" fill={shade} transform={`rotate(${Math.sin(step) * 4} 170 -400)`} /><path d="M148 -386C112 -376 104 -306 132 -274" stroke={trim} strokeWidth={5} fill="none" />
          <circle cx={244} cy={-338} r={8} fill={line} /><path d="M230 -352Q246 -362 260 -350" stroke={line} strokeWidth={4} fill="none" />
        </g>
      </g>
    </g>
  );
}

export const Camel = memo(function Camel({ skin, cloth, gold }: { skin: string; cloth: string; gold: string }) {
  return <g><g stroke={skin} strokeWidth={16} strokeLinecap="round"><path d="M-70 -130L-78 0M-46 -130L-40 0M56 -130L48 0M78 -130L88 0" /></g><path d="M-104 -150C-110 -210 -50 -200 -20 -262C10 -210 90 -220 104 -170C130 -176 142 -230 146 -276L172 -272C172 -200 150 -120 92 -118H-70Q-100 -120 -104 -150Z" fill={skin} /><path d="M140 -300Q150 -322 176 -312L214 -296Q216 -276 188 -276L148 -270Z" fill={skin} /><path d="M-54 -216Q-20 -262 20 -218L30 -140H-62Z" fill={cloth} /><path d="M-62 -140H30V-152H-60Z" fill={gold} /></g>;
});

export const PeacockFeather = memo(function PeacockFeather({ l = 600, stem, barb, a, b, c, d }: { l?: number; stem: string; barb: string; a: string; b: string; c: string; d: string }) {
  const s = l / 600;
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 0V-520" stroke={stem} strokeWidth={5} />
      {range(16).map((i) => { const y = -120 - i * 25; const w = 22 + i * 2.6; return <path key={i} d={`M0 ${y}q${-w * 0.7} -10 ${-w} -46M0 ${y}q${w * 0.7} -10 ${w} -46`} stroke={barb} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />; })}
      <g transform="translate(0 -524)"><path d="M0 92C-74 44 -72 -52 0 -84C72 -52 74 44 0 92Z" fill={barb} /><path d="M0 72C-56 34 -54 -38 0 -64C54 -38 56 34 0 72Z" fill={a} /><path d="M0 54C-40 26 -38 -26 0 -46C38 -26 40 26 0 54Z" fill={b} /><path d="M0 40C-28 20 -26 -14 -10 -20Q0 -6 10 -20C26 -14 28 20 0 40Z" fill={c} /><circle cy={14} r={8} fill={d} /></g>
    </g>
  );
});

/** Body and neck only; feathers are drawn behind it. Stands on (0,0). */
export const PeacockBody = memo(function PeacockBody({ a, b, gold, white }: { a: string; b: string; gold: string; white: string }) {
  return <g><path d="M-24 0L-30 -76M24 0L28 -76" stroke={gold} strokeWidth={8} /><path d="M-24 0h-22M-24 0h20M24 0h22M24 0h-18" stroke={gold} strokeWidth={6} strokeLinecap="round" /><path d="M0 -58C-92 -66 -112 -170 -74 -236C-52 -276 -34 -300 -30 -366C-28 -420 34 -424 38 -372C42 -310 58 -280 76 -236C106 -166 90 -66 0 -58Z" fill={a} />{range(4).flatMap((r) => range(5 - (r % 2)).map((i) => <path key={`${r}${i}`} transform={`translate(${(i - (4 - (r % 2)) / 2) * 32} ${-112 - r * 30}) rotate(180)`} d={petal(24, 28, 0.2)} fill={r % 2 ? b : blend(a, b, 0.45)} />))}<circle cx={6} cy={-392} r={37} fill={a} /><path d="M38 -402L78 -386L38 -376Z" fill={gold} /><circle cx={16} cy={-396} r={12} fill={white} /><circle cx={18} cy={-396} r={6} fill="#141414" />{[-26, -9, 8, 25].map((k) => <g key={k} transform={`translate(2 -424) rotate(${k})`}><path d="M0 0V-44" stroke={gold} strokeWidth={3} /><path d={petal(17, 26, 0.8)} transform="translate(0 -40)" fill={b} /></g>)}</g>;
});

export function Butterfly({ s = 40, a, b, flap }: { s?: number; a: string; b: string; flap: number }) {
  const k = 0.35 + Math.abs(Math.sin(flap)) * 0.65;
  return <g transform={`scale(${s / 40})`}>{[1, -1].map((d) => <g key={d} transform={`scale(${d * k} 1)`}><path d="M0 -4C14 -46 56 -42 50 -14C46 4 18 6 0 0Z" fill={a} /><path d="M0 0C20 2 42 16 32 32C20 46 4 22 0 4Z" fill={b} /><circle cx={36} cy={-20} r={5} fill={b} /></g>)}<ellipse rx={3} ry={16} fill={b} /></g>;
}

export const Plane = memo(function Plane({ c, shade }: { c: string; shade: string }) {
  return <g><path d="M70 0L-60 -46L-34 -4Z" fill={c} /><path d="M70 0L-34 -4L-34 34L-12 12Z" fill={shade} /><path d="M70 0L-12 12L18 40Z" fill={c} /></g>;
});

export const Chandelier = memo(function Chandelier({ c, light, glow, drop = 200, flick = 0 }: { c: string; light: string; glow: string; drop?: number; flick?: number }) {
  return <g><path d={`M0 0V${drop}`} stroke={c} strokeWidth={4} /><g transform={`translate(0 ${drop})`}><circle r={210} cy={60} fill={glow} opacity={0.1 + flick * 0.03} /><path d="M0 -20C-20 10 -14 40 0 60C14 40 20 10 0 -20Z" fill={c} />{[-150, -84, 84, 150].map((x, i) => { const y = Math.abs(x) > 100 ? 40 : 66; return <g key={x}><path d={`M0 ${50}Q${x * 0.6} ${y + 60} ${x} ${y}`} stroke={c} strokeWidth={5} fill="none" /><path d={`M${x - 15} ${y}H${x + 15}L${x + 9} ${y + 12}H${x - 9}Z`} fill={c} /><rect x={x - 5} y={y - 28} width={10} height={28} fill={light} /><path transform={`translate(${x} ${y - 28})`} d={petal(13, 26 + (i % 2 ? flick : 1 - flick) * 6, 0.9)} fill={glow} /></g>; })}{range(11).map((i) => { const x = (i - 5) * 26; const y = 96 + Math.cos(((i - 5) / 5) * 1.4) * 34; return <g key={i}><path d={`M${x} ${y - 30}V${y}`} stroke={c} strokeWidth={1.5} /><path d={`M${x} ${y}l6 11l-6 13l-6 -13Z`} fill={light} opacity={0.9} /></g>; })}</g></g>;
});

export const Moon = memo(function Moon({ r = 120, c, glow, crater }: { r?: number; c: string; glow: string; crater: string }) {
  return <g><circle r={r * 2.3} fill={glow} opacity={0.06} /><circle r={r * 1.6} fill={glow} opacity={0.09} /><circle r={r} fill={c} /><g fill={crater} opacity={0.35}><circle cx={-r * 0.3} cy={-r * 0.24} r={r * 0.2} /><circle cx={r * 0.32} cy={r * 0.16} r={r * 0.13} /><circle cx={-r * 0.1} cy={r * 0.44} r={r * 0.1} /><circle cx={r * 0.24} cy={-r * 0.46} r={r * 0.08} /></g></g>;
});
export const SunRays = memo(function SunRays({ r, n, c, inner = 0.6 }: { r: number; n: number; c: string; inner?: number }) {
  return <g fill={c}>{range(n).map((i) => { const a = (i * 360) / n; const [x, y] = polar(0, 0, r, a); const w = (360 / n) * 0.3; const [x1, y1] = polar(0, 0, r * inner, a - w), [x2, y2] = polar(0, 0, r * inner, a + w); return <path key={i} d={`M${x1} ${y1}L${x} ${y}L${x2} ${y2}Z`} />; })}</g>;
});
/** Shikhara temple, about 620 wide, standing on (0,0). */
export const Temple = memo(function Temple({ wall, shade, line, flag, light }: { wall: string; shade: string; line: string; flag: string; light: string }) {
  const tower = (w: number, h: number) => `M${-w / 2} 0C${-w * 0.48} ${-h * 0.5} ${-w * 0.26} ${-h * 0.82} ${-w * 0.1} ${-h}H${w * 0.1}C${w * 0.26} ${-h * 0.82} ${w * 0.48} ${-h * 0.5} ${w / 2} 0Z`;
  const Tower = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <g transform={`translate(${x} ${y})`}><path d={tower(w, h)} fill={wall} /><path d={`M0 0V${-h}`} stroke={shade} strokeWidth={w * 0.17} opacity={0.55} />{range(9).map((i) => { const t = i / 9; const ww = w * (1 - t * t * 0.72); return <path key={i} d={`M${-ww / 2} ${-h * t}H${ww / 2}`} stroke={shade} strokeWidth={5} opacity={0.7} />; })}<ellipse cy={-h - 8} rx={w * 0.15} ry={w * 0.055} fill={line} /><path d={`M${-w * 0.05} ${-h - 12}Q0 ${-h - w * 0.34} ${w * 0.05} ${-h - 12}Z`} fill={line} /></g>;
  return <g><Tower x={-190} y={-170} w={170} h={280} /><Tower x={190} y={-170} w={170} h={280} /><Tower x={0} y={-190} w={290} h={540} /><path d="M0 -826V-900" stroke={line} strokeWidth={5} /><path d="M2 -900L84 -876L2 -850Z" fill={flag} /><rect x={-300} y={-182} width={600} height={146} fill={wall} /><rect x={-318} y={-194} width={636} height={20} fill={shade} />{[-254, -168, 142, 228].map((x) => <rect key={x} x={x} y={-174} width={26} height={138} fill={shade} opacity={0.6} />)}<path d={archPath(-66, -168, 132, 132, 66, 3)} fill={light} /><path d={archPath(-66, -168, 132, 132, 66, 3)} fill="none" stroke={line} strokeWidth={5} /><rect x={-332} y={-36} width={664} height={18} fill={shade} /><rect x={-360} y={-18} width={720} height={18} fill={wall} /></g>;
});
