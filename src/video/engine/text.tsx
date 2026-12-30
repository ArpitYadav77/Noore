import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import type { TextAlign } from "../../lib/types";
import { ramp, useInvitation, type Box, type Reveal } from "./context";
import { fontStack, type FontDef } from "./fonts";
import { fitLines } from "./fit";

let canvas: CanvasRenderingContext2D | null = null;
const measurer = (font: FontDef, weight: number, tracking: number) => (text: string, size: number) => {
  canvas ??= document.createElement("canvas").getContext("2d");
  canvas!.font = `${weight} 100px ${fontStack(font)}`;
  return (canvas!.measureText(text).width / 100 + tracking * [...text].length) * size;
};
const hasDevanagari = (s: string) => /[\u0900-\u097f]/.test(s);
const graphemes = (s: string) => (typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)].map((x) => x.segment) : [...s]);

export interface TextProps {
  children: string;
  role?: "display" | "body" | "script";
  size: number;
  width?: number;
  maxLines?: number;
  delay?: number;
  color?: string;
  caps?: boolean;
  tracking?: number;
  bold?: boolean;
  weight?: number;
  foil?: boolean;
  reveal?: Reveal;
  align?: TextAlign;
  lineHeight?: number;
  style?: CSSProperties;
}

/** Text that always fits: it wraps, then shrinks within sensible limits, and animates in the template's own style. */
export function T({ children, role = "body", size, width = 860, maxLines = 2, delay = 0, color, caps, tracking, bold, weight, foil, reveal, align, lineHeight, style }: TextProps) {
  const { fonts, pal, theme, align: ctxAlign, signature } = useInvitation();
  const frame = useCurrentFrame() - delay;
  const font = role === "display" ? fonts.display : role === "script" ? (fonts.script ?? fonts.display) : fonts.body;
  const isDeva = hasDevanagari(children);
  const upper = caps && !font.joined && !isDeva;
  const text = (upper ? children.toLocaleUpperCase("en") : children).trim();
  // Letter-spacing breaks the headline bar in Devanagari and the joins in script faces.
  const ls = font.joined || isDeva ? 0 : (tracking ?? 0);
  const w = weight ?? (bold ? font.bold : font.weight);
  const fit = useMemo(
    () => fitLines(text, { size: size * font.scale, width, maxLines, measure: measurer(font, w, ls) }),
    [text, size, font, width, maxLines, w, ls, signature],
  );
  if (!text) return null;
  const a = align ?? ctxAlign;
  let mode: Reveal = reveal ?? theme.reveal;
  if (mode === "letters" && (font.joined || isDeva || foil)) mode = foil ? "fade" : "wipe";
  const lh = lineHeight ?? (isDeva ? Math.max(font.lineHeight, 1.35) : font.lineHeight);
  const fill = color ?? pal.ink;
  const sheen = (frame * 1.1) % 260;
  const foilStyle: CSSProperties = foil
    ? { backgroundImage: `linear-gradient(105deg, ${pal.accent} 0%, ${pal.accent2} 28%, ${pal.accent} 52%, ${pal.accent2} 78%, ${pal.accent} 100%)`, backgroundSize: "220% 100%", backgroundPosition: `${sheen}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
    : { color: fill };
  return (
    <div style={{ width, textAlign: a, fontFamily: fontStack(font), fontWeight: w, fontSize: fit.size, lineHeight: lh, letterSpacing: ls ? `${ls}em` : undefined, ...style }}>
      {fit.lines.map((line, i) => {
        const f = frame - i * 5;
        const base: CSSProperties = { whiteSpace: "nowrap", display: "inline-block", padding: "0.3em 0.45em", margin: "-0.3em -0.45em", ...foilStyle };
        // Trailing letter-spacing would push centred text off centre.
        if (ls && a === "center") base.paddingLeft = `${0.45 + ls}em`;
        if (mode === "letters") {
          let n = -1;
          return (
            <div key={i}><span style={base}>{line.split(" ").map((word, wi) => (
              <span key={wi} style={{ display: "inline-block", whiteSpace: "pre" }}>{graphemes(word + (wi < line.split(" ").length - 1 ? " " : "")).map((g, gi) => {
                n++; const p = ramp(f, n * 1.3, n * 1.3 + 20);
                return <span key={gi} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 0.28}em)` }}>{g}</span>;
              })}</span>
            ))}</span></div>
          );
        }
        const p = ramp(f, 0, mode === "wipe" ? 38 : 26);
        let s: CSSProperties = { opacity: p };
        if (mode === "fade") s.transform = `translateY(${(1 - p) * 26}px)`;
        if (mode === "zoom") s.transform = `scale(${1.14 - 0.14 * p})`;
        if (mode === "blur" && p < 1) s.filter = `blur(${(1 - p) * 14}px)`;
        if (mode === "wipe") { const m = p >= 1 ? undefined : `linear-gradient(100deg, #000 ${p * 125 - 25}%, transparent ${p * 125}%)`; s = { maskImage: m, WebkitMaskImage: m, opacity: f < 0 ? 0 : 1 }; }
        if (mode === "rise") {
          s = { transform: `translateY(${(1 - p) * 1.25}em)`, opacity: p > 0.02 ? 1 : 0 };
          return <div key={i} style={{ clipPath: p >= 1 ? undefined : "inset(-0.4em -1em -0.12em -1em)" }}><span style={{ ...base, ...s }}>{line}</span></div>;
        }
        return <div key={i}><span style={{ ...base, ...s }}>{line}</span></div>;
      })}
    </div>
  );
}

/** Any element that should arrive with the text. */
export function Appear({ delay = 0, y = 24, scale = 1, children, style }: { delay?: number; y?: number; scale?: number; children: ReactNode; style?: CSSProperties }) {
  const p = ramp(useCurrentFrame() - delay, 0, 28);
  return <div style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * y}px) scale(${scale + (1 - scale) * p})` }}>{children}</div>;
}

/** Final safety net: a column that scales itself down if its content is taller than the space the design allows. */
export function FitBox({ box, gap = 0, align, children }: { box: Box; gap?: number; align?: TextAlign; children: ReactNode }) {
  const { signature, align: ctxAlign } = useInvitation();
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setScale(Math.min(1, box.h / Math.max(1, el.offsetHeight), box.w / Math.max(1, el.offsetWidth)));
  }, [signature, box.h, box.w]);
  const a = align ?? ctxAlign;
  const items = a === "left" ? "flex-start" : a === "right" ? "flex-end" : "center";
  const v = box.v ?? "center";
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, display: "flex", flexDirection: "column", alignItems: items, justifyContent: v === "center" ? "center" : v === "start" ? "flex-start" : "flex-end" }}>
      <div ref={ref} style={{ display: "flex", flexDirection: "column", alignItems: items, gap, flexShrink: 0, transform: `scale(${scale})`, transformOrigin: `${a === "center" ? "50%" : a === "left" ? "0%" : "100%"} ${v === "center" ? "50%" : v === "start" ? "0%" : "100%"}` }}>
        {children}
      </div>
    </div>
  );
}
