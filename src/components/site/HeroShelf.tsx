"use client";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { getTemplate } from "@/lib/catalog";
import { cover, LivePreview } from "../player/LivePreview";

const shelf = [["floral-elegance", "couple"], ["midnight-royale", "couple"], ["royal-maharaja", "live"], ["modern-geometry", "opening"], ["mughal-garden", "couple"]] as const;
/** Five real invitations standing on a shelf. The middle one is playing. */
export function HeroShelf() {
  const reduce = useReducedMotion();
  return (
    <div className="mx-auto flex max-w-[1360px] items-end justify-center gap-3 overflow-hidden px-4 pt-3 sm:gap-6">
      {shelf.map(([id, scene], i) => {
        const far = Math.abs(i - 2); const t = getTemplate(id)!;
        const size = far === 0 ? "w-[62vw] max-w-[318px] shrink-0" : far === 1 ? "w-[42vw] max-w-[250px] shrink-0" : "hidden w-[205px] shrink-0 lg:block";
        return (
          <motion.div key={id} className={size} initial={reduce ? false : { y: 90 + far * 40 }} animate={{ y: 0 }} transition={{ duration: 1, delay: far * 0.08, ease: [0.22, 0.8, 0.24, 1] }}>
            <Link href={`/templates/${id}`} aria-label={`View ${t.name}`} className="block overflow-hidden rounded-t-[10px] shadow-lift">
              {scene === "live" ? <LivePreview templateId={id} priority sizes="318px" /> : <Image src={cover(id, scene)} alt="" width={540} height={960} priority={far === 1} sizes="250px" className="h-auto w-full" />}
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
