"use client";
import { CloudRain, Flame, Flower2, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/project";
import type { Courtyard } from "@/scene/courtyard";

type State = "poster" | "live" | "none";
/** Home page opening: a real-time courtyard the visitor can play with. The poster stands in until it is ready, or for good where 3D is not possible. */
export function CourtyardHero() {
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Courtyard | null>(null); const names = useRef(["Ishita", "Kabir"]);
  const [state, setState] = useState<State>("poster"); const [bride, setBride] = useState("Ishita"); const [groom, setGroom] = useState("Kabir"); const [rain, setRain] = useState(false); const [lamps, setLamps] = useState(false);
  useEffect(() => {
    const el = box.current!, cv = canvas.current!; let off = false; const undo: (() => void)[] = []; const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData; if (saveData) { setState("none"); return; }
    const begin = async () => {
      try {
        const [{ Courtyard }, fonts] = await Promise.all([import("@/scene/courtyard"), import("@/video/engine/fonts")]); await fonts.loadFonts(["cinzel"]).catch(() => {}); if (off) return;
        const s = new Courtyard(cv, { font: fonts.fontStack(fonts.getFont("cinzel")), reduced, onReady: () => { if (!off) setState("live"); }, onLost: () => setState("none") }); scene.current = s; if (process.env.NODE_ENV !== "production") (window as unknown as { courtyard: Courtyard }).courtyard = s; s.setNames(names.current[0], names.current[1]);
        let seen = false; const run = () => (seen && !document.hidden ? s.start() : s.stop()); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.02 }); io.observe(el); const ro = new ResizeObserver(() => s.resize()); ro.observe(el);
        let down: number | null = null; const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(); if (e.pointerType === "mouse" || down !== null) s.pointer(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1); if (down !== null) { s.drag((e.clientX - down) * 0.0022); down = e.clientX; } };
        const press = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest("a,button,input,label")) down = e.clientX; }; const lift = () => { down = null; }; const scroll = () => s.scroll(scrollY / Math.max(1, el.offsetHeight));
        el.addEventListener("pointermove", at); el.addEventListener("pointerdown", press); addEventListener("pointerup", lift); addEventListener("pointercancel", lift); addEventListener("scroll", scroll, { passive: true }); document.addEventListener("visibilitychange", run);
        undo.push(() => { io.disconnect(); ro.disconnect(); el.removeEventListener("pointermove", at); el.removeEventListener("pointerdown", press); removeEventListener("pointerup", lift); removeEventListener("pointercancel", lift); removeEventListener("scroll", scroll); document.removeEventListener("visibilitychange", run); });
      } catch { if (!off) setState("none"); }
    };
    const wait = setTimeout(() => void begin(), 60); return () => { off = true; clearTimeout(wait); undo.forEach((f) => f()); scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { names.current = [bride.trim(), groom.trim()]; scene.current?.setNames(bride.trim(), groom.trim()); }, [bride, groom]);
  const chip = "inline-flex min-h-11 items-center gap-2 rounded-full border border-ivory/30 bg-burgundy-deep/60 px-4 text-[16px] text-ivory transition-colors hover:border-gold hover:text-[#f3dc9c] aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-burgundy-deep";
  const input = "min-h-11 w-full border-0 border-b border-ivory/40 bg-transparent px-0 text-[21px] text-ivory placeholder:text-ivory/50 focus:border-gold focus:outline-none";
  return (
    <section ref={box} className="on-dark relative isolate min-h-[700px] touch-pan-y overflow-hidden bg-[#140811] text-ivory max-lg:min-h-[880px] lg:h-[calc(100svh-72px)] lg:max-h-[980px]">
      <Image src="/scene/courtyard-wide.webp" alt="" fill priority sizes="100vw" className="-z-20 hidden object-cover sm:block" /><Image src="/scene/courtyard-tall.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover sm:hidden" />
      <canvas ref={canvas} aria-hidden className={`absolute inset-0 -z-10 h-full w-full transition-opacity duration-700 ${state === "live" ? "opacity-100" : "opacity-0"}`} />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#140811] via-[#140811]/70 to-transparent to-60% lg:bg-gradient-to-r lg:from-[#140811]/85 lg:via-[#140811]/30 lg:to-transparent lg:to-60%" />
      <div className="shell flex h-full min-h-[inherit] flex-col justify-end pb-9 pt-[400px] lg:justify-center lg:py-12">
        <div className="max-w-[520px]">
          <h1 className="text-[40px] leading-[1.060] sm:text-[56px] lg:max-w-[8.5em] xl:text-[68px]">Your wedding story, beautifully invited.</h1>
          <p className="mt-4 max-w-[44ch] text-[18px] text-ivory/85 lg:mt-5 lg:text-[20px]">Animated wedding invitations, made in minutes. Every design is yours for ₹59, once.</p>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-8"><Link href="/templates" className="btn-gold">Choose a design</Link><Link href="/biodata" className="inline-flex min-h-12 items-center rounded-full border border-ivory/45 px-6 hover:border-gold hover:text-[#f3dc9c]">Make a free biodata</Link></div>
          {state !== "none" && <div className={`transition-opacity duration-700 ${state === "live" ? "opacity-100" : "opacity-0"}`} inert={state !== "live"}>
            <div className="mt-7 grid max-w-[420px] grid-cols-[1fr_auto_1fr] items-end gap-3 lg:mt-10"><label><span className="text-[15px] text-ivory/75">Bride</span><input className={input} value={bride} maxLength={LIMITS.name} onChange={(e) => setBride(e.target.value)} /></label><span aria-hidden className="pb-2 text-[21px] text-gold">&amp;</span><label><span className="text-[15px] text-ivory/75">Groom</span><input className={input} value={groom} maxLength={LIMITS.name} onChange={(e) => setGroom(e.target.value)} /></label></div>
            <div role="group" aria-label="Change the scene" className="mt-5 flex flex-wrap gap-2"><button type="button" className={chip} aria-pressed={lamps} onClick={() => { scene.current?.setLamps(!lamps); setLamps(!lamps); }}><Sparkles size={17} /> Light the diyas</button><button type="button" className={chip} aria-pressed={rain} onClick={() => { scene.current?.setRain(!rain); setRain(!rain); }}><CloudRain size={17} /> Rain</button><button type="button" className={chip} onClick={() => scene.current?.throwPetals()}><Flower2 size={17} /> Petals</button><button type="button" className={chip} onClick={() => scene.current?.stoke()}><Flame size={17} /> Feed the fire</button></div>
          </div>}
        </div>
      </div>
    </section>
  );
}
