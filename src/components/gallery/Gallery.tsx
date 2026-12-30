"use client";
import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { categories, moodOf, moods, templates } from "@/lib/catalog";
import type { Template } from "@/lib/types";
import { PreviewDialog } from "./PreviewDialog";
import { TemplateCard } from "./TemplateCard";

export function Gallery() {
  const params = useSearchParams(); const [q, setQ] = useState(params.get("q") ?? ""); const [cat, setCat] = useState(categories.find((c) => c === params.get("category")) ?? "All"); const [mood, setMood] = useState<string>(moods.find((m) => m === params.get("style")) ?? "Any"); const [preview, setPreview] = useState<Template | null>(null);
  useEffect(() => { const u = new URLSearchParams(); if (q) u.set("q", q); if (cat !== "All") u.set("category", cat); if (mood !== "Any") u.set("style", mood); history.replaceState(history.state, "", u.size ? `?${u}` : location.pathname); }, [q, cat, mood]);
  const list = useMemo(() => { const words = q.toLowerCase().split(/\s+/).filter(Boolean); return templates.filter((t) => (cat === "All" || t.categories.includes(cat as Template["categories"][number])) && (mood === "Any" || moodOf(t) === mood) && words.every((w) => `${t.name} ${t.tagline} ${t.description} ${t.motion} ${t.categories.join(" ")} ${t.palettes.map((p) => p.name).join(" ")}`.toLowerCase().includes(w))); }, [q, cat, mood]);
  const reset = () => { setQ(""); setCat("All"); setMood("Any"); }; const active = q || cat !== "All" || mood !== "Any";
  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_auto]">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Category">{["All", ...categories].map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c as typeof cat)} className="min-h-11 shrink-0 rounded-full border border-sand px-4 text-[16px] transition-colors hover:border-gold aria-pressed:border-burgundy aria-pressed:bg-burgundy aria-pressed:text-ivory">{c}</button>)}</div>
        <div className="flex items-stretch gap-3">
          <label className="relative flex-1 lg:w-60"><span className="sr-only">Search designs</span><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “lotus” or “navy”" className="field pl-10" /></label>
          <label><span className="sr-only">Style</span><select value={mood} onChange={(e) => setMood(e.target.value)} className="field h-full max-w-[44vw]"><option value="Any">Any style</option>{moods.map((m) => <option key={m}>{m}</option>)}</select></label>
        </div>
      </div>
      <p className="mt-6 flex min-h-11 items-center gap-4 text-stone" aria-live="polite">{list.length} {list.length === 1 ? "design" : "designs"}{active && <button type="button" onClick={reset} className="link inline-flex min-h-11 items-center gap-1"><X size={16} /> Clear filters</button>}</p>
      {list.length ? <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-7 md:gap-y-14 xl:grid-cols-4">{list.map((t, i) => <TemplateCard key={t.id} template={t} onPreview={setPreview} priority={i < 4} />)}</div>
        : <div className="mt-6 rounded-2xl bg-cream px-6 py-16 text-center"><p className="font-display text-[28px] text-burgundy">No design matches all of that</p><p className="mt-2 text-stone">Remove a filter, or search for a colour, a flower or a place.</p><button type="button" className="btn-primary mt-6" onClick={reset}>Show all 20 designs</button></div>}
      {preview && <PreviewDialog template={preview} onClose={() => setPreview(null)} />}
    </>
  );
}
