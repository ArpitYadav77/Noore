import { random, useCurrentFrame } from "remotion";
import { useParticlesOn } from "../engine/context";
import { HEIGHT, WIDTH } from "../engine/timeline";
import { petal, range, starPath } from "./geometry";
import { Layer } from "./svg";

type Kind = "dust" | "petals" | "stars" | "fireflies" | "bokeh" | "sparkle";
/**
 * Deterministic particles: position depends only on the frame number, so the preview
 * and the exported video always match exactly.
 */
export function Particles({ kind, colors, count, seed = "s", opacity = 1 }: { kind: Kind; colors: string[]; count: number; seed?: string; opacity?: number }) {
  const frame = useCurrentFrame();
  const on = useParticlesOn();
  if (!on || opacity <= 0) return null;
  const r = (i: number, k: string) => random(`${seed}${i}${k}`);
  return (
    <Layer style={{ opacity, pointerEvents: "none" }}>
      {range(count).map((i) => {
        const c = colors[i % colors.length]; const a = r(i, "a"), b = r(i, "b"), s = r(i, "s"), t = r(i, "t");
        if (kind === "stars") return <circle key={i} cx={a * WIDTH} cy={b * HEIGHT} r={1 + s * 2.4} fill={c} opacity={0.35 + 0.55 * Math.abs(Math.sin(frame * (0.015 + t * 0.03) + i))} />;
        if (kind === "sparkle") { const life = (frame * (0.008 + t * 0.006) + s) % 1; return <path key={i} d={starPath(8 + s * 16, 4, 0.12)} transform={`translate(${a * WIDTH} ${b * HEIGHT}) scale(${Math.sin(life * Math.PI)})`} fill={c} opacity={0.85} />; }
        if (kind === "bokeh") { const y = (b * 1.3 - frame * (0.0002 + t * 0.0003)) % 1.3; return <circle key={i} cx={a * WIDTH + Math.sin(frame * 0.01 + i) * 30} cy={(y < 0 ? y + 1.3 : y) * HEIGHT} r={26 + s * 84} fill={c} opacity={0.05 + 0.08 * t} />; }
        if (kind === "fireflies") { const x = a * WIDTH + Math.sin(frame * 0.013 * (0.5 + s) + i) * 90, y = b * HEIGHT + Math.cos(frame * 0.011 * (0.5 + t) + i * 2) * 70; const g = Math.max(0, Math.sin(frame * 0.045 * (0.6 + s) + i * 1.7)); return <g key={i} opacity={g}><circle cx={x} cy={y} r={15} fill={c} opacity={0.18} /><circle cx={x} cy={y} r={4.5} fill={c} /></g>; }
        const speed = kind === "petals" ? 0.0011 + t * 0.0012 : -(0.0003 + t * 0.0006);
        const y = ((((b + frame * speed) % 1.15) + 1.15) % 1.15) * HEIGHT - 120;
        const x = a * WIDTH + Math.sin(frame * 0.02 * (0.4 + s) + i) * (kind === "petals" ? 70 : 24);
        if (kind === "dust") return <circle key={i} cx={x} cy={y} r={1.4 + s * 3.6} fill={c} opacity={(0.25 + 0.6 * Math.abs(Math.sin(frame * 0.03 + i))) * (0.4 + t * 0.6)} />;
        return <path key={i} d={petal(20 + s * 12, 30 + s * 18, 0)} transform={`translate(${x} ${y}) rotate(${i * 50 + frame * (0.7 + t * 1.3)}) scale(${0.35 + Math.abs(Math.cos(frame * 0.03 + i)) * 0.65} 1)`} fill={c} opacity={0.3 + 0.55 * Math.min(1, Math.abs(x - WIDTH / 2) / 420) ** 2} />;
      })}
    </Layer>
  );
}
