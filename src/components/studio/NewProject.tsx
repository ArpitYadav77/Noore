"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getTemplate, templates } from "@/lib/catalog";
import { createProject } from "@/lib/project";
import { projects } from "@/lib/store/projects";

export function NewProject() {
  const router = useRouter(); const q = useSearchParams(); const started = useRef(false); const [error, setError] = useState(false);
  useEffect(() => {
    if (started.current) return; started.current = true;
    const t = getTemplate(q.get("template") ?? "") ?? templates[0]; const p = createProject(t.id); const palette = q.get("palette"); if (t.palettes.some((x) => x.id === palette)) p.design.paletteId = palette!;
    projects.save(p).then(() => router.replace(`/studio/${p.id}`), () => setError(true));
  }, [q, router]);
  return <div className="grid h-dvh place-items-center px-6 text-center text-stone" role="status">{error ? <p>This browser is not letting us save. Turn off private browsing or free some space, then reload.</p> : "Setting up your invitation"}</div>;
}
