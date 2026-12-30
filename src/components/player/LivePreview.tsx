"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { sampleProject } from "@/lib/project";
import type { WeddingProject } from "@/lib/types";
import type { InvitationPlayerProps } from "./InvitationPlayer";

export const LazyPlayer = dynamic(() => import("./InvitationPlayer"), { ssr: false });
export const cover = (id: string, scene = "couple") => `/previews/${id}-${scene}.jpg`;

/** Shows a real still first, then swaps in the live animation when it scrolls into view. */
export function LivePreview({ templateId, project, sizes = "360px", priority, className = "", ...player }: { templateId: string; project?: WeddingProject; sizes?: string; priority?: boolean } & Omit<InvitationPlayerProps, "project">) {
  const [show, setShow] = useState(false); const ref = useRef<HTMLDivElement>(null); const sample = useMemo(() => sampleProject(templateId), [templateId]);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: "120px" }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="absolute inset-x-0 top-0 aspect-[9/16]"><Image src={cover(templateId, "opening")} alt="" fill sizes={sizes} priority={priority} className="object-cover" /></div>
      {/* The spacer keeps the full height while the player loads, so nothing on the page jumps. */}
      <div className="relative grid *:[grid-area:1/1]"><div aria-hidden className={player.mode === "full" ? "pb-[84px]" : ""}><div className="aspect-[9/16]" /></div>{show && <div className="min-w-0"><LazyPlayer project={project ?? sample} mode="ambient" {...player} /></div>}</div>
    </div>
  );
}
export const LazyStill = dynamic(() => import("./ProjectStill"), { ssr: false });
