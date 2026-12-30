"use client";
import type { PointerEvent, ReactNode } from "react";

/** Turns its child gently towards the pointer, with a light that follows it. Styles live under `.tilt` in globals.css. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const move = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse") return; const el = e.currentTarget, b = el.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.setProperty("--rx", `${(0.5 - y) * 9}deg`); el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`); el.style.setProperty("--px", `${x * 100}%`); el.style.setProperty("--py", `${y * 100}%`); };
  const rest = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };
  return <div className={`tilt ${className}`} onPointerMove={move} onPointerLeave={rest}><div className="tilt-face">{children}</div></div>;
}
