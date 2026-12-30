import type { CSSProperties, ReactNode } from "react";
import { HEIGHT, WIDTH } from "../engine/timeline";

/** Full-canvas SVG layer. All artwork uses 1080 x 1920 coordinates. */
export function Layer({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>;
}
export const Fill = ({ style, children }: { style?: CSSProperties; children?: ReactNode }) => <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>;
export const At = ({ x, y, s = 1, r = 0, o, flip, children }: { x: number; y: number; s?: number; r?: number; o?: number; flip?: boolean; children: ReactNode }) =>
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`} opacity={o}>{children}</g>;
/** Line that draws itself. */
export function Draw({ d, p, ...rest }: { d: string; p: number; stroke: string; strokeWidth?: number; opacity?: number; strokeLinecap?: "round" | "butt" }) {
  return p <= 0 ? null : <path d={d} fill="none" pathLength={1} strokeDasharray={p >= 1 ? undefined : "1 1"} strokeDashoffset={p >= 1 ? undefined : 1 - p} {...rest} />;
}
