export interface FitOptions {
  size: number;
  width: number;
  maxLines: number;
  measure: (text: string, size: number) => number;
  /** Smallest share of the requested size we prefer before allowing an extra line. */
  minScale?: number;
}
export interface FitResult { size: number; lines: string[] }

/** Greedy wrap, then balance so a two-line heading does not leave one short word behind. */
export function wrap(text: string, width: number, measure: (t: string) => number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const greedy = (limit: number) => {
    const lines: string[] = []; let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (line && measure(next) > limit) { lines.push(line); line = w; } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const base = greedy(width);
  if (base.length < 2) return base;
  let lo = width * 0.4, hi = width;
  for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; if (greedy(mid).length <= base.length) hi = mid; else lo = mid; }
  return greedy(hi);
}

/** Pure text fitting: finds the largest size at which the text fits its width and line count. */
export function fitLines(text: string, { size, width, maxLines, measure, minScale = 0.55 }: FitOptions): FitResult {
  let lines: string[] = [];
  for (let s = size; s >= size * minScale; s *= 0.94) {
    lines = wrap(text, width, (t) => measure(t, s));
    if (lines.length <= maxLines && lines.every((l) => measure(l, s) <= width)) return { size: s, lines };
  }
  const s = size * minScale;
  lines = wrap(text, width, (t) => measure(t, s));
  // One very long unbroken word: shrink to the width whatever it takes.
  const widest = Math.max(...lines.map((l) => measure(l, s)), 1);
  return { size: widest > width ? (s * width) / widest : s, lines };
}
