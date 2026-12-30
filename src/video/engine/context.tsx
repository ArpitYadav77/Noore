import { createContext, useContext, type ComponentType, type ReactNode } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { Palette, SceneKind, Template, TextAlign, WeddingProject } from "../../lib/types";
import type { FontDef } from "./fonts";
import type { Timeline, TimelineScene } from "./timeline";

export type Reveal = "fade" | "rise" | "letters" | "blur" | "wipe" | "zoom";
export type Exit = "fade" | "lift" | "zoom" | "left" | "blur";
export interface Box { x: number; y: number; w: number; h: number; v?: "center" | "start" | "end" }

export interface Theme {
  reveal: Reveal;
  exit: Exit;
  caps?: boolean;
  tracking?: number;
  /** Multiplier for display sizes. */
  scale?: number;
  /** Metallic gradient on headline type. */
  foil?: boolean;
  /** Colour token for headlines. */
  head?: keyof Palette;
  couple: "stacked" | "offset" | "tall" | "inline";
  family: "stacked" | "columns" | "letter";
  events: "list" | "timeline" | "cards" | "table" | "feature";
  venue: "triptych" | "numeral" | "calendar" | "stack";
  portrait: "arch" | "oval" | "circle" | "square" | "scallop" | "polaroid" | "full";
  Divider: ComponentType<{ width?: number; delay?: number }>;
}

export interface SceneProps { scene: TimelineScene }
/** What a template file exports. `Stage` is the artwork behind the words, `Front` the artwork before them. */
export interface TemplateArt {
  theme: Theme;
  Stage: ComponentType;
  Front?: ComponentType;
  box: (kind: SceneKind, scene: TimelineScene) => Box;
  scenes?: Partial<Record<SceneKind, ComponentType<SceneProps>>>;
}

export interface InvitationContext {
  project: WeddingProject;
  template: Template;
  pal: Palette;
  theme: Theme;
  fonts: { display: FontDef; body: FontDef; script: FontDef | null };
  align: TextAlign;
  timeline: Timeline;
  /** Changes whenever layout could change, so text is only re-measured when needed. */
  signature: string;
}
const Ctx = createContext<InvitationContext | null>(null);
export const InvitationProvider = Ctx.Provider;
export const useInvitation = (): InvitationContext => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useInvitation must be used inside an Invitation");
  return v;
};
export const usePalette = () => useInvitation().pal;

export const ease = Easing.bezier(0.22, 0.8, 0.24, 1);
export const easeInOut = Easing.bezier(0.6, 0, 0.3, 1);
/** Clamped, eased 0 → 1 between two frames. */
export const ramp = (frame: number, start: number, end: number, easing = ease) =>
  interpolate(frame, [start, Math.max(end, start + 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Position of the artwork within the whole film. Must be called from Stage or Front, which use global frames. */
export function useWorld() {
  const frame = useCurrentFrame();
  const { timeline } = useInvitation();
  let index = 0;
  for (const s of timeline.scenes) if (s.index > 0 && frame > s.from - 6) index = Math.max(index, s.index - 1 + ramp(frame, s.from - 6, s.from + 34, easeInOut));
  /** 1 while a scene of that kind is showing, easing to 0 either side. */
  const presence = (...kinds: SceneKind[]) => {
    let v = 0;
    for (const s of timeline.scenes) {
      if (!kinds.includes(s.kind)) continue;
      const into = s.index === 0 ? 1 : ramp(frame, s.from - 4, s.from + 26, easeInOut);
      const out = s.index === timeline.scenes.length - 1 ? 1 : 1 - ramp(frame, s.from + s.duration - OUT, s.from + s.duration + 14, easeInOut);
      v = Math.max(v, Math.min(into, out));
    }
    return v;
  };
  const current = [...timeline.scenes].reverse().find((s) => frame >= s.from) ?? timeline.scenes[0];
  return { frame, index, presence, current, t: frame / timeline.durationInFrames, last: timeline.scenes.length - 1 };
}
const OUT = 20;

/** Secondary decoration the customer can switch off. */
export function Ornament({ children }: { children: ReactNode }) {
  return useInvitation().project.design.ornaments ? <>{children}</> : null;
}
export function useParticlesOn() {
  const { project, template } = useInvitation();
  return template.supports.particles && project.design.particles;
}

/** #rrggbb + alpha */
export const alpha = (hex: string, a: number) => hex + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0");
export const blend = (a: string, b: string, t: number) => {
  const c = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(mix(c(a, i), c(b, i), t)).toString(16).padStart(2, "0")).join("");
};
export const isDark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) < 128; };
