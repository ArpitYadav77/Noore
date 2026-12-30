import { z } from "zod";
import { getTemplate, templates } from "./catalog";
import { musicTracks } from "./music";
import type { EventType, WeddingEvent, WeddingProject } from "./types";

export const LIMITS = { name: 40, venue: 80, city: 50, parents: 90, message: 240, eventName: 40, rsvp: 60, guest: 50, events: 8 } as const;

const text = (max: number) => z.string().max(max).transform((s) => s.replace(/[\u0000-\u0008\u000b-\u001f]/g, ""));
const isoDate = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]);
const clock = z.union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)]);
/** Photos must be files that our own upload route stored. Arbitrary URLs would let a caller make the renderer fetch them. */
export const UPLOAD_URL = /^\/api\/uploads\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/;
const photo = z.string().regex(UPLOAD_URL).optional();
export const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

export const projectSchema = z.object({
  id: uuid,
  version: z.literal(1),
  templateId: z.string().refine((id) => !!getTemplate(id), "Unknown template"),
  createdAt: z.string().max(40),
  updatedAt: z.string().max(40),
  couple: z.object({
    bride: text(LIMITS.name), groom: text(LIMITS.name), order: z.enum(["bride-first", "groom-first"]),
    photo, photoFocus: z.number().min(0).max(100),
  }),
  wedding: z.object({ date: isoDate, time: clock, venue: text(LIMITS.venue), city: text(LIMITS.city), rsvp: text(LIMITS.rsvp) }),
  family: z.object({
    brideParents: text(LIMITS.parents), groomParents: text(LIMITS.parents),
    brideGrandparents: text(LIMITS.parents), groomGrandparents: text(LIMITS.parents), message: text(LIMITS.message),
  }),
  events: z.array(z.object({
    id: z.string().max(40), type: z.enum(["haldi", "mehendi", "sangeet", "wedding", "reception", "custom"]),
    name: text(LIMITS.eventName), date: isoDate, time: clock, venue: text(LIMITS.venue),
  })).max(LIMITS.events),
  design: z.object({
    paletteId: z.string().max(40), fontPairingId: z.string().max(40), align: z.enum(["left", "center", "right"]),
    background: z.enum(["signature", "calm", "photo"]), backgroundPhoto: photo, particles: z.boolean(), ornaments: z.boolean(),
  }),
  music: z.object({ trackId: z.string().refine((id) => musicTracks.some((t) => t.id === id)), volume: z.number().min(0).max(1), muted: z.boolean() }),
  language: z.enum(["en", "hi", "bilingual"]),
  invocation: z.enum(["none", "ganesh", "om", "shubh", "custom"]),
  invocationText: text(80),
  guestName: text(LIMITS.guest),
  renderIds: z.array(uuid).max(20),
});

export const EVENT_NAMES: Record<EventType, string> = {
  haldi: "Haldi", mehendi: "Mehendi", sangeet: "Sangeet", wedding: "Wedding Ceremony", reception: "Reception", custom: "New event",
};

/** YYYY-MM-DD arithmetic in UTC so it never shifts across time zones. */
export const addDays = (iso: string, days: number): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const newEvent = (type: EventType, date = "", time = "", venue = ""): WeddingEvent => ({
  id: crypto.randomUUID().slice(0, 8), type, name: type === "custom" ? "" : EVENT_NAMES[type], date, time, venue,
});

/** A new project starts with sample details, so the preview is beautiful before the customer types anything. */
export function createProject(templateId: string, now = new Date()): WeddingProject {
  const template = getTemplate(templateId) ?? templates[0];
  const date = addDays(now.toISOString().slice(0, 10), 120);
  return {
    id: crypto.randomUUID(), version: 1, templateId: template.id,
    createdAt: now.toISOString(), updatedAt: now.toISOString(),
    couple: { bride: "Ananya", groom: "Vihaan", order: "bride-first", photoFocus: 35 },
    wedding: { date, time: "19:00", venue: "The Lake Pavilion", city: "Udaipur", rsvp: "" },
    family: {
      brideParents: "Meera & Rajesh Sharma", groomParents: "Kavita & Arjun Mehta", brideGrandparents: "", groomGrandparents: "",
      message: "With joyful hearts, we invite you to share in our celebration and bless the couple.",
    },
    events: [
      newEvent("haldi", addDays(date, -1), "10:00", "Garden Courtyard"),
      newEvent("mehendi", addDays(date, -1), "16:00", "Jasmine Terrace"),
      newEvent("sangeet", addDays(date, -1), "19:30", "The Grand Lawn"),
      newEvent("wedding", date, "19:00", "The Lake Pavilion"),
      newEvent("reception", addDays(date, 1), "20:00", "Crystal Ballroom"),
    ],
    design: { paletteId: template.palettes[0].id, fontPairingId: "template", align: template.id === "modern-geometry" || template.id === "minimal-luxury" ? "left" : "center", background: "signature", particles: true, ornaments: true },
    music: { trackId: template.defaultMusic, volume: 0.7, muted: false },
    language: "en", invocation: template.categories.includes("Spiritual") || template.categories.includes("Traditional") ? "ganesh" : "none",
    invocationText: "", guestName: "", renderIds: [],
  };
}

/** Fixed sample used for thumbnails and website previews, so server and browser always agree. */
export function sampleProject(templateId: string): WeddingProject {
  const p = createProject(templateId, new Date("2027-08-15T00:00:00Z"));
  return { ...p, id: "00000000-0000-4000-8000-000000000000", events: p.events.map((e, i) => ({ ...e, id: `e${i}` })) };
}

/** Switching design keeps every personal detail and resets only the look. */
export function switchTemplate(project: WeddingProject, templateId: string): WeddingProject {
  const fresh = createProject(templateId);
  return { ...project, templateId: fresh.templateId, design: { ...project.design, paletteId: fresh.design.paletteId, fontPairingId: "template", align: fresh.design.align }, music: { ...project.music, trackId: fresh.music.trackId } };
}

/** Accepts anything read from storage and returns a valid project, or null if it is beyond repair. */
export function normaliseProject(raw: unknown): WeddingProject | null {
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) return null;
  const project = parsed.data as WeddingProject;
  const template = getTemplate(project.templateId)!;
  if (!template.palettes.some((x) => x.id === project.design.paletteId)) project.design.paletteId = template.palettes[0].id;
  return project;
}

export interface Issue { field: string; section: string; message: string }
/** Things to fix before exporting. Editing is never blocked. */
export function exportIssues(p: WeddingProject): Issue[] {
  const out: Issue[] = [];
  if (!p.couple.bride.trim()) out.push({ field: "bride", section: "couple", message: "Add the bride's name" });
  if (!p.couple.groom.trim()) out.push({ field: "groom", section: "couple", message: "Add the groom's name" });
  if (!p.wedding.date) out.push({ field: "date", section: "wedding", message: "Choose a wedding date" });
  if (!p.wedding.venue.trim() && !p.wedding.city.trim()) out.push({ field: "venue", section: "wedding", message: "Add a venue or city" });
  p.events.forEach((e, i) => { if (!e.name.trim()) out.push({ field: `event-${e.id}`, section: "events", message: `Name event ${i + 1}, or remove it` }); });
  return out;
}

export const projectTitle = (p: WeddingProject): string => {
  const names = p.couple.order === "bride-first" ? [p.couple.bride, p.couple.groom] : [p.couple.groom, p.couple.bride];
  return names.map((n) => n.trim()).filter(Boolean).join(" & ") || "Untitled invitation";
};
