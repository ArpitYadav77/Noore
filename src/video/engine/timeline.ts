import type { SceneKind, Template, WeddingEvent, WeddingProject } from "../../lib/types";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Frames shared by neighbouring scenes while one leaves and the next arrives. */
export const OVERLAP = 16;

export interface TimelineScene {
  key: string;
  kind: SceneKind;
  index: number;
  from: number;
  duration: number;
  /** Frame at which everything in the scene has arrived. The editor seeks here. */
  hold: number;
  events: WeddingEvent[];
  page: number;
  pages: number;
}
export interface Timeline { scenes: TimelineScene[]; durationInFrames: number }

export const sortEvents = (events: WeddingEvent[]) => events.filter((e) => e.name.trim());

const chunk = <T,>(list: T[], size: number): T[][] => {
  const pages = Math.ceil(list.length / size);
  const out: T[][] = []; let i = 0;
  // Balanced pages: 5 events at 4 per page become 3 + 2, never 4 + 1.
  for (let p = 0; p < pages; p++) { const n = Math.ceil((list.length - i) / (pages - p)); out.push(list.slice(i, i + n)); i += n; }
  return out;
};

const hasFamily = (p: WeddingProject) => Object.values(p.family).some((v) => v.trim());

/** Turns a template's scene plan and the customer's details into exact frames. Empty scenes are dropped. */
export function buildTimeline(template: Template, project: WeddingProject): Timeline {
  const scenes: TimelineScene[] = [];
  let from = 0;
  const push = (kind: SceneKind, seconds: number, events: WeddingEvent[] = [], page = 0, pages = 1) => {
    const duration = Math.round(seconds * FPS);
    scenes.push({ key: `${kind}-${page}`, kind, index: scenes.length, from, duration, hold: from + duration - OVERLAP - 10, events, page, pages });
    from += duration - OVERLAP;
  };
  for (const s of template.scenes) {
    if (s.kind === "portrait" && !project.couple.photo) continue;
    if (s.kind === "family" && !hasFamily(project)) continue;
    if (s.kind === "events") {
      const pages = chunk(sortEvents(project.events), template.eventsPerScene);
      pages.forEach((ev, i) => push("events", template.eventsPerScene === 1 ? s.seconds + 0.3 : s.seconds + ev.length * 1.1, ev, i, pages.length));
      continue;
    }
    push(s.kind, s.seconds);
  }
  return { scenes, durationInFrames: from + OVERLAP };
}
