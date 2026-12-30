import assert from "node:assert/strict";
import test from "node:test";
import { getTemplate, templates } from "../src/lib/catalog";
import { dateParts, eventName } from "../src/lib/i18n";
import { musicTracks } from "../src/lib/music";
import { addDays, createProject, exportIssues, LIMITS, newEvent, normaliseProject, projectSchema, projectTitle, switchTemplate } from "../src/lib/project";
import { fitLines, wrap } from "../src/video/engine/fit";
import { buildTimeline, FPS } from "../src/video/engine/timeline";

const measure = (t: string, size: number) => [...t].length * size * 0.5;

test("text always ends up inside its width", () => {
  for (const text of ["Ananya", "Anantha Padmanabhan Venkataraman Iyer", "W".repeat(LIMITS.name), "ab ".repeat(80), "श्रीमती सावित्री देवी"]) for (const width of [200, 520, 860]) for (const maxLines of [1, 2, 4]) {
    const { size, lines } = fitLines(text, { size: 120, width, maxLines, measure });
    assert.ok(lines.every((l) => measure(l, size) <= width + 0.01), `${text} at ${width}`);
    assert.equal(lines.join(" "), text.trim().split(/\s+/).join(" "), "no words are lost");
  }
});
test("wrapping balances lines", () => { const l = wrap("one two three four five six", 100, (t) => t.length * 5); assert.equal(l.length, 2); assert.ok(Math.abs(l[0].length - l[1].length) < 7); });

test("the catalogue holds 20 complete, distinct templates", () => {
  assert.equal(templates.length, 20); assert.equal(new Set(templates.map((t) => t.id)).size, 20); assert.equal(new Set(templates.map((t) => t.name)).size, 20);
  for (const t of templates) { assert.ok(t.palettes.length >= 2, t.id); assert.ok(musicTracks.some((m) => m.id === t.defaultMusic), t.id); assert.ok(t.categories.length, t.id); }
});
test("every template makes a valid project and a sensible timeline", () => {
  for (const t of templates) {
    const p = createProject(t.id); assert.ok(projectSchema.safeParse(p).success, t.id); assert.deepEqual(exportIssues(p), []);
    const tl = buildTimeline(t, p); const s = tl.durationInFrames / FPS; assert.ok(s >= 15 && s <= 90, `${t.id} is ${s}s`);
    assert.equal(tl.scenes[0].from, 0); tl.scenes.slice(1).forEach((x, i) => assert.ok(x.from > tl.scenes[i].from && x.from <= tl.scenes[i].from + tl.scenes[i].duration, `${t.id} has no gap`));
  }
});
test("the timeline follows the content", () => {
  const t = templates[0]; const p = createProject(t.id); const base = buildTimeline(t, p);
  assert.ok(!base.scenes.some((s) => s.kind === "portrait")); assert.ok(!buildTimeline(t, { ...p, events: [] }).scenes.some((s) => s.kind === "events"));
  assert.ok(buildTimeline(t, { ...p, couple: { ...p.couple, photo: "/api/uploads/x" } }).scenes.some((s) => s.kind === "portrait"));
  assert.ok(buildTimeline(t, { ...p, events: [...p.events, ...["Pithi","Garba","Vidaai"].map((name) => ({ ...newEvent("custom"), name }))] }).durationInFrames > base.durationInFrames);
});
test("bad data is rejected, including photo addresses we did not create", () => {
  const p = createProject(templates[0].id);
  assert.equal(normaliseProject(null), null); assert.equal(normaliseProject({ ...p, templateId: "nope" }), null);
  for (const photo of ["https://example.com/a.jpg", "/api/uploads/../../.env", "file:///c:/x.png"]) assert.equal(normaliseProject({ ...p, couple: { ...p.couple, photo } }), null, photo);
  assert.equal(normaliseProject({ ...p, couple: { ...p.couple, bride: "x".repeat(LIMITS.name + 1) } }), null);
  assert.equal(normaliseProject({ ...p, design: { ...p.design, paletteId: "gone" } })!.design.paletteId, templates[0].palettes[0].id);
});
test("changing design keeps the personal details", () => {
  const p = createProject(templates[0].id); p.couple.bride = "Zoya"; const q = switchTemplate(p, templates[5].id);
  assert.deepEqual([q.id, q.couple, q.events, q.family], [p.id, p.couple, p.events, p.family]); assert.ok(getTemplate(q.templateId)!.palettes.some((x) => x.id === q.design.paletteId));
});
test("missing details are reported with a section to fix them in", () => {
  const p = createProject(templates[0].id); p.couple.bride = " "; p.wedding.date = ""; p.events[0].name = "";
  assert.deepEqual(exportIssues(p).map((i) => i.section), ["couple", "wedding", "events"]); assert.equal(projectTitle(p), p.couple.groom);
});
test("dates do not drift and languages are translated", () => {
  assert.equal(addDays("2027-02-28", 1), "2027-03-01"); assert.equal(dateParts("", "en"), null);
  const en = dateParts("2027-12-13", "en")!; assert.match(en.full, /December/); assert.match(en.full, /13/); assert.match(dateParts("2027-12-13", "hi")!.full, /[\u0900-\u097f]/);
  assert.match(eventName("hi", "haldi", "Haldi"), /[\u0900-\u097f]/); assert.equal(eventName("hi", "haldi", "Pithi"), "Pithi");
});
