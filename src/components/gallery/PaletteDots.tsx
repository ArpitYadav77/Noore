import type { Palette } from "@/lib/types";

export function PaletteDots({ palettes, value, onChange }: { palettes: Palette[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {palettes.map((p) => (
        <button key={p.id} type="button" aria-pressed={p.id === value} onClick={() => onChange(p.id)} className="flex min-h-12 items-center gap-2.5 rounded-full border border-sand bg-white py-1.5 pl-2 pr-4 text-[15px] transition-colors hover:border-gold aria-pressed:border-burgundy aria-pressed:ring-1 aria-pressed:ring-burgundy">
          <span className="flex" aria-hidden>{[p.bg, p.accent, p.accent2, p.accent3].map((c, i) => <span key={i} className="-ml-1.5 size-7 rounded-full border-2 border-white first:ml-0" style={{ background: c }} />)}</span>{p.name}
        </button>
      ))}
    </div>
  );
}
