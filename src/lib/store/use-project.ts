"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { WeddingProject } from "../types";
import { projects } from "./projects";

export type SaveState = "saved" | "saving" | "error";
/** Loads one project and saves edits shortly after typing stops, and immediately when the page is left. */
export function useProject(id: string) {
  const [project, setProject] = useState<WeddingProject | null | undefined>(undefined); const [saveState, setSaveState] = useState<SaveState>("saved");
  const pending = useRef<WeddingProject | null>(null); const timer = useRef<ReturnType<typeof setTimeout>>(undefined); const latest = useRef<WeddingProject | null>(null);
  const flush = useCallback(async () => {
    clearTimeout(timer.current); const p = pending.current; if (!p) return; pending.current = null;
    try { await projects.save(p); if (!pending.current) setSaveState("saved"); } catch { pending.current ??= p; setSaveState("error"); }
  }, []);
  useEffect(() => { let live = true; projects.get(id).then((p) => { if (live) { latest.current = p; setProject(p); } }, () => live && setProject(null)); return () => { live = false; }; }, [id]);
  useEffect(() => { const hide = () => void flush(); addEventListener("pagehide", hide); document.addEventListener("visibilitychange", hide); return () => { removeEventListener("pagehide", hide); document.removeEventListener("visibilitychange", hide); void flush(); }; }, [flush]);
  const update = useCallback((change: (p: WeddingProject) => WeddingProject, touch = true) => {
    if (!latest.current) return;
    const next = change(latest.current); if (touch) next.updatedAt = new Date().toISOString();
    latest.current = next; pending.current = next; setProject(next); setSaveState("saving"); clearTimeout(timer.current); timer.current = setTimeout(() => void flush(), 600);
  }, [flush]);
  return { project, update, flush, saveState };
}
