import type { EventType, LanguageMode, WeddingProject } from "./types";

/**
 * Every fixed phrase that appears inside an invitation. To add a language, add a dictionary with the
 * same keys and extend LanguageMode. Names and venues are always shown exactly as typed.
 */
const en = {
  together: "Together with their families",
  invite: "request the pleasure of your company at their wedding",
  weds: "weds", and: "&", dear: "Dear", weAreGettingMarried: "We are getting married",
  weddingOf: "The wedding of", daughterOf: "Daughter of", sonOf: "Son of", grandDaughterOf: "Granddaughter of", grandSonOf: "Grandson of",
  blessings: "With the blessings of", celebrations: "The Celebrations", saveTheDate: "Save the date", venue: "Venue", at: "at", rsvp: "RSVP",
  closing: "Your presence is our blessing", seeYou: "We look forward to celebrating with you", from: "From", to: "To", date: "Date", time: "Time", passenger: "Guest", honoured: "Our honoured guest", starring: "Starring", presents: "Two families present",
};
type Dict = Record<keyof typeof en, string>;
const hi: Dict = {
  together: "सपरिवार सादर आमंत्रण", invite: "हमारे विवाह समारोह में आपकी उपस्थिति प्रार्थनीय है",
  weds: "संग", and: "एवं", dear: "प्रिय", weAreGettingMarried: "शुभ विवाह", weddingOf: "शुभ विवाह", daughterOf: "सुपुत्री", sonOf: "सुपुत्र",
  grandDaughterOf: "सुपौत्री", grandSonOf: "सुपौत्र", blessings: "आशीर्वाद सहित", celebrations: "मांगलिक कार्यक्रम", saveTheDate: "शुभ तिथि", venue: "विवाह स्थल", at: "समय", rsvp: "संपर्क",
  closing: "आपकी उपस्थिति ही हमारा सौभाग्य है", seeYou: "आपके आगमन की प्रतीक्षा में", from: "प्रेषक", to: "स्थान", date: "तिथि", time: "समय", passenger: "अतिथि", honoured: "हमारे सम्मानित अतिथि", starring: "वर-वधू", presents: "दो परिवारों का मिलन",
};
const EVENTS_HI: Record<EventType, string> = { haldi: "हल्दी", mehendi: "मेहंदी", sangeet: "संगीत", wedding: "विवाह संस्कार", reception: "स्वागत समारोह", custom: "" };
const EVENTS_EN: Record<EventType, string> = { haldi: "Haldi", mehendi: "Mehendi", sangeet: "Sangeet", wedding: "Wedding Ceremony", reception: "Reception", custom: "" };

export type Phrase = keyof typeof en;
export const phrase = (lang: LanguageMode, key: Phrase): string => (lang === "hi" ? hi : en)[key];
/** Second line used by bilingual invitations. */
export const secondPhrase = (lang: LanguageMode, key: Phrase): string | undefined => (lang === "bilingual" ? hi[key] : undefined);

export function eventName(lang: LanguageMode, type: EventType, typed: string): string {
  const standard = typed.trim() === EVENTS_EN[type] && type !== "custom";
  if (!standard || lang === "en") return typed;
  return lang === "hi" ? EVENTS_HI[type] : `${typed} · ${EVENTS_HI[type]}`;
}

const INVOCATIONS = { none: "", ganesh: "॥ श्री गणेशाय नमः ॥", om: "ॐ", shubh: "॥ शुभ विवाह ॥" } as const;
export const invocation = (p: Pick<WeddingProject, "invocation" | "invocationText">): string =>
  p.invocation === "custom" ? p.invocationText : INVOCATIONS[p.invocation];

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

export interface DateParts { day: string; dayNumber: number; month: string; monthShort: string; monthNumber: number; year: string; weekday: string; full: string; short: string }
/** Written out by hand rather than with Intl, so the browser preview and the render server always match. */
export function dateParts(iso: string, lang: LanguageMode): DateParts | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCMonth() !== mo - 1) return null;
  const month = (lang === "hi" ? MONTHS_HI : MONTHS_EN)[mo - 1];
  const weekday = (lang === "hi" ? DAYS_HI : DAYS_EN)[dt.getUTCDay()];
  const monthShort = lang === "hi" ? month : month.slice(0, 3);
  return { day: String(d), dayNumber: d, month, monthShort, monthNumber: mo, year: String(y), weekday, full: `${weekday}, ${d} ${month} ${y}`, short: `${d} ${monthShort}` };
}
export function formatTime(t: string, lang: LanguageMode): string {
  const m = /^(\d{2}):(\d{2})$/.exec(t);
  if (!m) return "";
  const h = Number(m[1]);
  const clock = `${h % 12 || 12}${m[2] === "00" ? "" : `:${m[2]}`}`;
  if (lang === "hi") return `${h < 4 ? "रात्रि" : h < 12 ? "प्रातः" : h < 16 ? "दोपहर" : h < 20 ? "सायं" : "रात्रि"} ${clock} बजे`;
  return `${clock} ${h < 12 ? "am" : "pm"}`;
}
