import { useState, type CSSProperties, type ReactNode } from "react";
import { Img, useCurrentFrame } from "remotion";
import { alpha, ramp, useInvitation, type SceneProps, type Theme } from "../engine/context";
import { Appear, T, type TextProps } from "../engine/text";
import { archPath, range, scallop } from "../primitives/geometry";
import { useCopy } from "./copy";
import type { Phrase } from "../../lib/i18n";

/** Theme-aware helpers -------------------------------------------------------------- */
export function Head({ size, ...rest }: TextProps) {
  const { theme, pal } = useInvitation();
  return <T role="display" caps={theme.caps} tracking={theme.tracking} foil={theme.foil} color={pal[theme.head ?? "accent"] as string} maxLines={1} {...rest} size={size * (theme.scale ?? 1)} />;
}
/** Names use the script face when the template has one. */
export function Name({ size, ...rest }: TextProps) {
  const { fonts } = useInvitation();
  return fonts.script ? <Head role="script" caps={false} size={size * 1.12} {...rest} /> : <Head size={size} {...rest} />;
}
export function Kicker({ k, text, delay = 0, size = 34, width = 800, color, style }: { k?: Phrase; text?: string; delay?: number; size?: number; width?: number; color?: string; style?: CSSProperties }) {
  const c = useCopy(); const { pal } = useInvitation();
  const second = k ? c.t2(k) : undefined;
  return <div style={style}><T size={size} caps tracking={0.16} width={width} delay={delay} reveal="fade" color={color ?? pal.muted}>{text ?? c.t(k!)}</T>{second && <T size={size} width={width} delay={delay + 4} reveal="fade" color={color ?? pal.muted}>{second}</T>}</div>;
}
export const Gap = ({ h }: { h: number }) => <div style={{ height: h, flexShrink: 0 }} />;

/** Photo with a shaped crop. A missing or broken file simply leaves the decorative frame. */
export function Photo({ w, h, shape, line }: { w: number; h: number; shape: Theme["portrait"]; line?: string }) {
  const c = useCopy(); const { pal } = useInvitation(); const frame = useCurrentFrame(); const [bad, setBad] = useState(false);
  const push = 1.04 + ramp(frame, 0, 130, (x) => x) * 0.08;
  const path = shape === "arch" ? archPath(0, 0, w, h, w * 0.62, 4) : shape === "scallop" ? scallop(w / 2, 14, 0.09, w / 2, h / 2) : null;
  const radius = shape === "oval" || shape === "circle" ? "50%" : 0;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: radius, clipPath: path ? `path("${path}")` : undefined, background: alpha(pal.accent, 0.18) }}>
        {c.photo && !bad ? <Img src={c.photo} onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${c.focus}%`, transform: `scale(${push})` }} />
          : <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center" }}><Head size={w * 0.3}>{c.initials.join(" & ")}</Head></div>}
      </div>
      {line && <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{path ? <path d={path} fill="none" stroke={line} strokeWidth={8} /> : radius ? <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill="none" stroke={line} strokeWidth={8} /> : <rect width={w} height={h} fill="none" stroke={line} strokeWidth={8} />}</svg>}
    </div>
  );
}

/** Scenes ---------------------------------------------------------------------------- */
export function Opening({ scene: _ }: SceneProps) {
  const c = useCopy(); const { theme, pal } = useInvitation(); const D = theme.Divider;
  return <>
    {c.invocation && <><T size={50} delay={14} color={pal.accent} reveal="fade" width={760}>{c.invocation}</T><Gap h={34} /></>}
    {c.guest && <><T size={42} delay={18} reveal="fade" width={740} color={pal.muted}>{`${c.t("dear")} ${c.guest},`}</T><Gap h={26} /></>}
    <Head size={104} delay={24} width={780} maxLines={3} lineHeight={1.16}>{c.t("weAreGettingMarried")}</Head>
    {c.t2("weAreGettingMarried") && <Head size={64} delay={30} width={760}>{c.t2("weAreGettingMarried")!}</Head>}
    <Gap h={26} /><D delay={40} /><Gap h={22} />
    <T size={44} delay={48} width={700} color={pal.muted} reveal="fade">{c.t("together")}</T>
  </>;
}

export function Couple(_: SceneProps) {
  const c = useCopy(); const { theme, pal, fonts } = useInvitation(); const D = theme.Divider; const [a, b] = c.people;
  const amp = c.t("and"); const invite = <T size={42} delay={70} width={700} maxLines={3} color={pal.muted} reveal="fade">{c.t("invite")}</T>;
  if (theme.couple === "offset") return (
    <div style={{ width: 880, display: "flex", flexDirection: "column" }}>
      <Name size={176} delay={10} width={800} align="left">{a.name}</Name>
      <div style={{ alignSelf: "center", margin: "-6px 0" }}><T role="display" size={96} width={300} delay={30} align="center" color={pal.accent2} reveal="zoom">{amp}</T></div>
      <Name size={176} delay={36} width={800} align="right" style={{ alignSelf: "flex-end" }}>{b.name}</Name>
      <Gap h={44} /><div style={{ alignSelf: "center" }}>{invite}</div>
    </div>
  );
  if (theme.couple === "tall") return <>
    <Head size={210} delay={8} width={900} lineHeight={0.98}>{a.name}</Head><Gap h={10} />
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}><D delay={30} width={150} /><T role="body" size={52} width={150} delay={30} color={pal.accent} reveal="fade">{amp}</T></div><Gap h={4} />
    <Head size={210} delay={22} width={900} lineHeight={0.98}>{b.name}</Head><Gap h={50} /><T size={42} delay={56} width={660} maxLines={3} color={pal.muted} reveal="fade">{c.t("invite")}</T>
  </>;
  if (theme.couple === "inline") return <>
    <Kicker k="weddingOf" delay={8} /><Gap h={34} />
    <Name size={142} delay={16} width={820}>{a.name}</Name><T size={46} width={300} delay={34} color={pal.accent} reveal="fade" caps tracking={0.2}>{c.t("weds")}</T><Name size={142} delay={34} width={820}>{b.name}</Name>
    <Gap h={30} /><D delay={56} /><Gap h={24} />{c.date && <T size={46} delay={62} width={760} reveal="fade">{c.date.full}</T>}
  </>;
  return <>
    <Kicker k="together" delay={6} width={740} /><Gap h={40} />
    <Name size={156} delay={14} width={800} lineHeight={1.12}>{a.name}</Name>
    <T role={fonts.script ? "display" : "body"} size={70} width={300} delay={34} color={pal.accent2 === pal.accent ? pal.ink : pal.accent} reveal="zoom">{amp}</T>
    <Name size={156} delay={36} width={800} lineHeight={1.12}>{b.name}</Name><Gap h={34} /><D delay={58} /><Gap h={28} />{invite}
  </>;
}

export function Portrait(_: SceneProps) {
  const c = useCopy(); const { theme, pal } = useInvitation();
  const names = `${c.people[0].name} ${c.t("and")} ${c.people[1].name}`;
  const [w, h] = theme.portrait === "circle" || theme.portrait === "scallop" ? [680, 680] : theme.portrait === "square" ? [720, 860] : [620, 840];
  return <><Appear delay={6} y={50} scale={0.94}><Photo w={w} h={h} shape={theme.portrait} line={pal.accent} /></Appear><Gap h={48} /><Name size={76} delay={34} width={820}>{names}</Name></>;
}

export function Family(_: SceneProps) {
  const c = useCopy(); const { theme, pal } = useInvitation(); const D = theme.Divider;
  const person = (x: (typeof c.people)[number], d: number, width: number) => (x.parents || x.grand) ? (
    <div>
      <Name size={theme.family === "columns" ? 66 : 84} delay={d} width={width}>{x.name}</Name>
      {x.parents && <><T size={34} delay={d + 8} width={width} color={pal.muted} reveal="fade">{x.rel}</T><T size={48} delay={d + 12} width={width} maxLines={3} bold reveal="fade">{x.parents}</T></>}
      {x.grand && <><Gap h={8} /><T size={30} delay={d + 16} width={width} color={pal.muted} reveal="fade">{x.grandRel}</T><T size={40} delay={d + 18} width={width} maxLines={3} reveal="fade">{x.grand}</T></>}
    </div>
  ) : null;
  const [a, b] = c.people; const has = !!(a.parents || a.grand || b.parents || b.grand);
  const msg = c.message && <T size={theme.family === "letter" ? 50 : 46} delay={theme.family === "letter" ? 14 : 64} width={760} maxLines={6} lineHeight={1.36} reveal="fade">{c.message}</T>;
  if (theme.family === "letter") return <>{c.message && <>{msg}<Gap h={44} /><D delay={34} /><Gap h={40} /></>}{person(a, 40, 780)}<Gap h={36} />{person(b, 54, 780)}</>;
  if (theme.family === "columns") return <>
    {has && <><Kicker k="blessings" delay={6} /><Gap h={44} /><div style={{ display: "flex", alignItems: "flex-start", gap: 40 }}>{person(a, 14, 400)}{(a.parents || a.grand) && (b.parents || b.grand) ? <Rule h={240} delay={20} /> : null}{person(b, 26, 400)}</div></>}
    {c.message && <>{has && <><Gap h={50} /><D delay={52} /><Gap h={44} /></>}{msg}</>}
  </>;
  return <>{has && <><Kicker k="blessings" delay={6} /><Gap h={34} />{person(a, 14, 780)}<Gap h={36} />{person(b, 30, 780)}</>}{c.message && <>{has && <><Gap h={38} /><D delay={54} /><Gap h={34} /></>}{msg}</>}</>;
}
export function Rule({ h, delay = 0 }: { h: number; delay?: number }) {
  const { pal } = useInvitation(); const p = ramp(useCurrentFrame() - delay, 0, 40);
  return <div style={{ width: 2, height: h, background: pal.accent, transform: `scaleY(${p})`, transformOrigin: "top", flexShrink: 0 }} />;
}

export function Events({ scene }: SceneProps) {
  const c = useCopy(); const { theme, pal, align } = useInvitation(); const frame = useCurrentFrame(); const list = scene.events.map(c.event);
  const title = <><Head size={82} delay={4} width={820} maxLines={2}>{c.t("celebrations")}</Head>{c.t2("celebrations") && <T size={44} delay={8} color={pal.muted} reveal="fade">{c.t2("celebrations")!}</T>}</>;
  const D = theme.Divider; const step = 13;
  if (theme.events === "feature") { const e = list[0]; return <><Kicker k="celebrations" delay={4} /><Gap h={30} /><Head size={150} delay={8} width={900} maxLines={2}>{e.name}</Head><Gap h={26} /><D delay={22} /><Gap h={26} />{e.date && <T size={52} delay={26} width={820} reveal="fade">{[e.date.full, e.time].filter(Boolean).join(" · ")}</T>}<T size={46} delay={32} width={820} color={pal.muted} reveal="fade">{e.venue}</T></>; }
  if (theme.events === "table") return <>
    {title}<Gap h={46} />
    {list.map((e, i) => { const d = 16 + i * step; const p = ramp(frame - d, 0, 30); return (
      <div key={e.id} style={{ width: 840, borderTop: `2px solid ${alpha(pal.accent, 0.55 * p)}`, padding: "28px 0", display: "flex", gap: 34, alignItems: "center" }}>
        <div style={{ width: 170, flexShrink: 0 }}>{e.date ? <><T role="display" size={104} width={170} align="left" delay={d} color={pal.accent} lineHeight={1}>{e.date.day}</T><T size={34} width={170} align="left" delay={d + 3} color={pal.muted} reveal="fade">{e.date.monthShort}</T></> : null}</div>
        <div><T role="display" size={60} width={630} align="left" delay={d + 4} caps={theme.caps} bold={false}>{e.name}</T><T size={38} width={630} align="left" delay={d + 8} color={pal.muted} reveal="fade">{[e.time, e.venue].filter(Boolean).join(" · ")}</T></div>
      </div>); })}
  </>;
  if (theme.events === "timeline") return <>
    {title}<Gap h={54} />
    <div style={{ position: "relative", width: 800 }}>
      <div style={{ position: "absolute", left: 27, top: 24, bottom: 40, width: 3, background: pal.accent, transform: `scaleY(${ramp(frame, 14, 40 + list.length * step)})`, transformOrigin: "top" }} />
      {list.map((e, i) => { const d = 18 + i * step; const p = ramp(frame - d, 0, 22); return (
        <div key={e.id} style={{ position: "relative", paddingLeft: 100, paddingBottom: i < list.length - 1 ? 58 : 0 }}>
          <div style={{ position: "absolute", left: 6, top: 14, width: 44, height: 44, transform: `rotate(45deg) scale(${p})`, background: pal.accent, border: `8px solid ${pal.surface}`, boxShadow: `0 0 0 3px ${pal.accent}` }} />
          <T role="display" size={70} width={700} align="left" delay={d + 2} color={pal.ink}>{e.name}</T>
          <T size={42} width={700} align="left" delay={d + 6} color={pal.accent} bold reveal="fade">{[e.date?.short, e.time].filter(Boolean).join(" · ")}</T>
          <T size={40} width={700} align="left" delay={d + 9} color={pal.muted} reveal="fade">{e.venue}</T>
        </div>); })}
    </div>
  </>;
  if (theme.events === "cards") return <>
    {title}<Gap h={44} />
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>{list.map((e, i) => { const d = 14 + i * step; return (
      <Appear key={e.id} delay={d} y={50} scale={0.96}><div style={{ width: 820, background: alpha(pal.surface, 0.94), border: `3px solid ${pal.accent}`, outline: `1.5px solid ${alpha(pal.accent, 0.6)}`, outlineOffset: -14, padding: "34px 44px", borderRadius: 6 }}>
        <T role="display" size={62} width={732} align="center" reveal="fade" color={pal[theme.head ?? "accent"] as string}>{e.name}</T><Gap h={4} />
        <T size={41} width={732} align="center" reveal="fade" bold>{[e.date ? `${e.date.weekday}, ${e.date.short}` : "", e.time].filter(Boolean).join(" · ")}</T>
        <T size={39} width={732} align="center" reveal="fade" color={pal.muted}>{e.venue}</T>
      </div></Appear>); })}</div>
  </>;
  return <>
    {title}<Gap h={26} /><D delay={12} /><Gap h={40} />
    {list.map((e, i) => { const d = 16 + i * step; return (
      <div key={e.id} style={{ paddingBottom: i < list.length - 1 ? 54 : 0 }}>
        <T role="display" size={68} width={800} delay={d} color={pal.ink} align={align}>{e.name}</T>
        <T size={43} width={800} delay={d + 5} bold color={pal.accent} reveal="fade">{[e.date ? `${e.date.weekday}, ${e.date.short}` : "", e.time].filter(Boolean).join(" · ")}</T>
        <T size={41} width={800} delay={d + 8} color={pal.muted} reveal="fade">{e.venue}</T>
      </div>); })}
  </>;
}

export function Venue(_: SceneProps) {
  const c = useCopy(); const { theme, pal } = useInvitation(); const D = theme.Divider; const d = c.date;
  const place = <>{c.venue && <Head size={84} delay={48} width={820} maxLines={2} lineHeight={1.15}>{c.venue}</Head>}{c.city && <T size={50} delay={56} width={800} reveal="fade">{c.city}</T>}</>;
  const rsvp = c.rsvp && <><Gap h={40} /><T size={38} delay={66} width={800} color={pal.muted} reveal="fade">{`${c.t("rsvp")}  ${c.rsvp}`}</T></>;
  if (!d) return <><Kicker k="venue" delay={6} /><Gap h={30} />{place}{rsvp}</>;
  if (theme.venue === "numeral") return <>
    <Kicker k="saveTheDate" delay={4} /><Head size={390} delay={8} width={820} lineHeight={1.02} reveal="zoom">{d.day}</Head><Gap h={16} />
    <T role="display" size={78} delay={24} width={820} caps={theme.caps} tracking={theme.tracking}>{`${d.month} ${d.year}`}</T><T size={44} delay={30} width={800} color={pal.muted} reveal="fade">{[d.weekday, c.time].filter(Boolean).join(" · ")}</T>
    <Gap h={42} /><D delay={40} /><Gap h={38} />{place}{rsvp}
  </>;
  if (theme.venue === "calendar") return <><Kicker k="saveTheDate" delay={4} /><Gap h={14} /><Head size={92} delay={8} width={820}>{`${d.month} ${d.year}`}</Head><Gap h={26} /><Calendar year={Number(d.year)} month={d.monthNumber} day={d.dayNumber} />{c.time && <><Gap h={26} /><T size={46} delay={44} bold reveal="fade">{c.time}</T></>}<Gap h={38} />{place}{rsvp}</>;
  if (theme.venue === "stack") return <><Kicker k="saveTheDate" delay={4} /><Gap h={26} /><Head size={118} delay={10} width={880} maxLines={2} lineHeight={1.08}>{`${d.day} ${d.month}`}</Head><Head size={118} delay={18} width={880} lineHeight={1.08}>{d.year}</Head><Gap h={18} /><T size={48} delay={28} width={800} reveal="fade">{[d.weekday, c.time].filter(Boolean).join(" · ")}</T><Gap h={42} /><D delay={38} /><Gap h={36} />{place}{rsvp}</>;
  const cell = (s: string, i: number) => <div style={{ width: 230, borderTop: `2px solid ${pal.accent}`, borderBottom: `2px solid ${pal.accent}`, padding: "20px 0" }}><T size={38} width={230} align="center" delay={18 + i * 6} caps tracking={0.06} reveal="fade">{s}</T></div>;
  return <>
    <Kicker k="saveTheDate" delay={4} /><Gap h={20} /><Head size={86} delay={8} width={800}>{d.month}</Head>
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>{cell(d.weekday, 0)}<Head size={230} delay={14} width={270} align="center" lineHeight={1.1} reveal="zoom">{d.day}</Head>{cell(c.time || d.monthShort, 1)}</div>
    <Head size={72} delay={26} width={800}>{d.year}</Head><Gap h={36} /><D delay={38} /><Gap h={34} />{place}{rsvp}
  </>;
}
export function Calendar({ year, month, day }: { year: number; month: number; day: number }) {
  const { pal, project } = useInvitation(); const frame = useCurrentFrame();
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); const days = new Date(Date.UTC(year, month, 0)).getUTCDate(); const cw = 104, ch = 82;
  return <div style={{ position: "relative", width: cw * 7, height: ch * (Math.ceil((first + days) / 7) + 1) }}>
    {(project.language === "hi" ? ["र", "सो", "मं", "बु", "गु", "शु", "श"] : ["S", "M", "T", "W", "T", "F", "S"]).map((x, i) => <div key={i} style={{ position: "absolute", left: i * cw, top: 0 }}><T size={32} width={cw} align="center" color={pal.muted} delay={12} reveal="fade">{x}</T></div>)}
    {range(days).map((i) => { const pos = first + i; const on = i + 1 === day; const p = ramp(frame, 36, 60); return <div key={i} style={{ position: "absolute", left: (pos % 7) * cw, top: (Math.floor(pos / 7) + 1) * ch, width: cw, height: ch }}>
      {on && <svg width={cw} height={ch} viewBox="-52 -41 104 82" style={{ position: "absolute", inset: 0, overflow: "visible" }}><path d={scallop(46, 12, 0.12)} fill={pal.accent} transform={`translate(0 -14) scale(${p}) rotate(${(1 - p) * 60})`} /></svg>}
      <div style={{ position: "relative" }}><T size={38} width={cw} align="center" bold={on} color={on && p > 0.5 ? pal.surface : pal.ink} delay={14 + i * 0.6} reveal="fade">{String(i + 1)}</T></div></div>; })}
  </div>;
}

export function Closing(_: SceneProps) {
  const c = useCopy(); const { theme, pal } = useInvitation(); const D = theme.Divider;
  return <>
    <Head size={88} delay={8} width={800} maxLines={4} lineHeight={1.2}>{c.t("closing")}</Head>{c.t2("closing") && <><Gap h={14} /><T size={46} delay={18} color={pal.muted} reveal="fade">{c.t2("closing")!}</T></>}
    <Gap h={34} /><D delay={30} /><Gap h={34} /><T size={44} delay={36} width={720} color={pal.muted} reveal="fade">{c.t("seeYou")}</T><Gap h={38} />
    <Name size={86} delay={46} width={840}>{`${c.people[0].name} ${c.t("and")} ${c.people[1].name}`}</Name>
    {c.date && <><Gap h={10} /><T size={42} delay={56} width={800} reveal="fade">{[`${c.date.day} ${c.date.month} ${c.date.year}`, c.city].filter(Boolean).join(" · ")}</T></>}
  </>;
}
export const defaultScenes = { opening: Opening, couple: Couple, portrait: Portrait, family: Family, events: Events, venue: Venue, closing: Closing };
export type Slot = ReactNode;
