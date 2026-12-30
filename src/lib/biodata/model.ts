import { z } from "zod";

/** A marriage biodata. It lives only in the visitor's browser: nothing here is ever sent to the server. */
export type Lang = "en" | "hi";
export interface Row { id: string; key?: string; label: string; value: string }
export interface Section { id: string; key?: string; title: string; rows: Row[] }
export interface Biodata { invocation: string; heading: string; name: string; photo?: string; photoFocus: number; lang: Lang; designId: string; sections: Section[] }

const LABELS: Record<string, [string, string]> = {
  personal: ["Personal details", "व्यक्तिगत विवरण"], family: ["Family", "पारिवारिक विवरण"], contact: ["Contact", "संपर्क"],
  dob: ["Date of birth", "जन्म तिथि"], tob: ["Time of birth", "जन्म समय"], pob: ["Place of birth", "जन्म स्थान"], height: ["Height", "कद"], religion: ["Religion", "धर्म"], community: ["Community", "समुदाय"], gotra: ["Gotra", "गोत्र"], rashi: ["Rashi", "राशि"], languages: ["Languages", "भाषाएँ"], education: ["Education", "शिक्षा"], work: ["Work", "व्यवसाय"], income: ["Annual income", "वार्षिक आय"], diet: ["Diet", "आहार"], interests: ["Interests", "रुचियाँ"],
  father: ["Father", "पिता"], fatherWork: ["Father’s work", "पिता का व्यवसाय"], mother: ["Mother", "माता"], motherWork: ["Mother’s work", "माता का व्यवसाय"], siblings: ["Brothers and sisters", "भाई-बहन"], native: ["Native place", "मूल निवास"],
  person: ["Contact person", "संपर्क व्यक्ति"], phone: ["Phone", "फ़ोन"], address: ["Address", "पता"],
};
export const HINTS: Record<string, string> = { dob: "14 February 1998", tob: "6:45 am", pob: "Jaipur", height: "5 ft 6 in", education: "MBA, Delhi University", work: "Product manager, Bengaluru", siblings: "One elder brother, married", phone: "98xxx xxxxx", interests: "Reading, classical dance, trekking" };
export const labelOf = (key: string, lang: Lang) => LABELS[key]?.[lang === "hi" ? 1 : 0] ?? key;
const HEADINGS: Record<Lang, string> = { en: "Biodata", hi: "परिचय पत्र" };
export const INVOCATIONS = ["॥ श्री गणेशाय नमः ॥", "ॐ", "ੴ", "بِسْمِ اللهِ"];
const id = () => Math.random().toString(36).slice(2, 10);
const section = (key: string, rows: string[]): Section => ({ id: id(), key, title: labelOf(key, "en"), rows: rows.map((k) => ({ id: id(), key: k, label: labelOf(k, "en"), value: "" })) });

export const newBiodata = (): Biodata => ({
  invocation: INVOCATIONS[0], heading: HEADINGS.en, name: "", photoFocus: 30, lang: "en", designId: "shahi",
  sections: [
    section("personal", ["dob", "tob", "pob", "height", "religion", "community", "gotra", "rashi", "languages", "education", "work", "income", "diet", "interests"]),
    section("family", ["father", "fatherWork", "mother", "motherWork", "siblings", "native"]), section("contact", ["person", "phone", "address"]),
  ],
});
const SAMPLE: Record<string, string> = { dob: "14 February 1998", tob: "6:45 am", pob: "Jaipur, Rajasthan", height: "5 ft 6 in", religion: "Hindu", gotra: "Kashyap", languages: "Hindi, English, Marwari", education: "MBA, Delhi University", work: "Product manager, Bengaluru", interests: "Kathak, reading, long train journeys", father: "Rajesh Sharma", fatherWork: "Architect", mother: "Meera Sharma", motherWork: "School principal", siblings: "One elder brother, married", native: "Jodhpur", person: "Rajesh Sharma", phone: "98xxx xxxxx", address: "Civil Lines, Jaipur" };
export const sampleBiodata = (designId = "shahi"): Biodata => { const b = newBiodata(); return { ...b, designId, name: "Ananya Sharma", sections: b.sections.map((s) => ({ ...s, rows: s.rows.map((r) => ({ ...r, value: SAMPLE[r.key ?? ""] ?? "" })) })) }; };

/** Translates the built-in labels. Anything the person renamed or added keeps their own words. */
export function setLanguage(b: Biodata, lang: Lang): Biodata {
  const swap = (text: string, key?: string) => (key && text === labelOf(key, b.lang) ? labelOf(key, lang) : text);
  return { ...b, lang, heading: b.heading === HEADINGS[b.lang] ? HEADINGS[lang] : b.heading, sections: b.sections.map((s) => ({ ...s, title: swap(s.title, s.key), rows: s.rows.map((r) => ({ ...r, label: swap(r.label, r.key) })) })) };
}
export const newRow = (): Row => ({ id: id(), label: "", value: "" });
export const isBlank = (b: Biodata) => !b.name.trim() && b.sections.every((s) => s.rows.every((r) => !r.value.trim()));

const row = z.object({ id: z.string(), key: z.string().optional(), label: z.string().max(60), value: z.string().max(400) });
const schema = z.object({ invocation: z.string().max(60), heading: z.string().max(40), name: z.string().max(80), photo: z.string().startsWith("data:image/").optional(), photoFocus: z.number().min(0).max(100), lang: z.enum(["en", "hi"]), designId: z.string(), sections: z.array(z.object({ id: z.string(), key: z.string().optional(), title: z.string().max(60), rows: z.array(row).max(40) })).max(10) });
const KEY = "noore.biodata.v1";
export function loadBiodata(): Biodata | null { try { const p = schema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null")); return p.success ? p.data : null; } catch { return null; } }
export function saveBiodata(b: Biodata): boolean { try { localStorage.setItem(KEY, JSON.stringify(b)); return true; } catch { return false; } }
export const clearBiodata = () => { try { localStorage.removeItem(KEY); } catch { /* nothing saved */ } };
