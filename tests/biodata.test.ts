import assert from "node:assert/strict";
import test from "node:test";
import { designs } from "../src/lib/biodata/designs";
import { isBlank, labelOf, newBiodata, sampleBiodata, setLanguage } from "../src/lib/biodata/model";

test("switching language translates built-in labels and keeps the person's own words", () => {
  const b = newBiodata(); b.sections[0].rows[0].label = "Birthday"; const hi = setLanguage(b, "hi");
  assert.equal(hi.sections[0].rows[0].label, "Birthday"); assert.equal(hi.sections[0].rows[1].label, labelOf("tob", "hi")); assert.equal(hi.heading, "परिचय पत्र");
  assert.deepEqual(setLanguage(hi, "en"), b);
});
test("every label has both languages, and a new biodata is blank", () => { const b = newBiodata(); assert.ok(isBlank(b)); assert.ok(!isBlank(sampleBiodata())); for (const s of b.sections) for (const r of s.rows) assert.notEqual(labelOf(r.key!, "hi"), labelOf(r.key!, "en")); assert.equal(new Set(designs.map((d) => d.id)).size, designs.length); });
