// Stress-tests designs with the hardest content we accept and writes one contact sheet per variant.
// Usage: node scripts/qa-templates.mjs <output folder> <long|hindi|photo> [template-id ...]
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import sharp from "sharp";
import { register } from "tsx/esm/api";
import { getBrowser, getServeUrl } from "./lib/remotion.mjs";

const unregister = register();
const { templates } = await import("../src/lib/catalog.ts"); const { sampleProject } = await import("../src/lib/project.ts"); const { buildTimeline } = await import("../src/video/engine/timeline.ts");
await unregister();
const [folder, variant, ...only] = process.argv.slice(2); await mkdir(folder, { recursive: true });
// A drawn stand-in for a portrait: light background, two figures, so cropping is easy to judge.
const photo = `data:image/jpeg;base64,${(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect width="900" height="1200" fill="#dfe8ee"/><rect y="800" width="900" height="400" fill="#8fa27c"/><path d="M130 1200q10-520 200-520t200 520z" fill="#a51d38"/><circle cx="330" cy="520" r="120" fill="#b97b57"/><path d="M390 1200q10-600 210-600t210 600z" fill="#efe6d2"/><circle cx="600" cy="430" r="125" fill="#a86f4c"/></svg>`)).jpeg().toBuffer()).toString("base64")}`;
const variants = {
  long(p, t) {
    p.couple = { ...p.couple, bride: "Venkata Subbalakshmi Narasimhachari Iyer", groom: "Anantha Padmanabhan Balasubramaniam Rao" }; p.guestName = "The Krishnamurthy & Balasubramanian families";
    p.wedding = { ...p.wedding, venue: "Sri Venkateswara Kalyana Mandapam and Convention Centre, Outer Ring Road West", city: "Thiruvananthapuram Metropolitan Region", rsvp: "Subramaniam Uncle +91 98xxx xxxxx, Lakshmi 97xxx xxxxx" };
    const parents = "Smt. Parvathavardhini Venkataraman & Sri. Balasubramaniam Venkataraman Iyer"; p.family = { brideParents: parents, groomParents: parents, brideGrandparents: parents, groomGrandparents: parents, message: "With the heavenly blessings of our elders and boundless joy in our hearts, we warmly request the honour of your presence, together with your whole family and friends, as our beloved children begin their new life together this winter." };
    p.events = p.events.map((e) => ({ ...e, name: `${e.name} and family gathering`.slice(0, 40), venue: "Sri Venkateswara Kalyana Mandapam, Rooftop Garden Terrace, Outer Ring Road" })); p.design.paletteId = t.palettes[1].id;
  },
  hindi(p, t) {
    p.language = "hi"; p.design.fontPairingId = "devanagari"; p.couple = { ...p.couple, bride: "अनन्या", groom: "विहान" }; p.wedding = { ...p.wedding, venue: "लेक पैलेस", city: "उदयपुर", rsvp: "रोहन, 98xxx xxxxx" }; p.guestName = "कपूर परिवार";
    p.family = { brideParents: "श्रीमती मीरा एवं श्री राजेश शर्मा", groomParents: "श्रीमती कविता एवं श्री अर्जुन मेहता", brideGrandparents: "श्रीमती सावित्री देवी शर्मा", groomGrandparents: "", message: "आपकी उपस्थिति हमारे लिए आशीर्वाद है। सपरिवार पधारकर वर-वधू को आशीष दें।" }; p.design.background = "calm"; p.design.paletteId = t.palettes.at(-1).id;
  },
  photo(p, t) { p.language = "bilingual"; p.couple.photo = photo; p.design.background = "photo"; p.design.backgroundPhoto = photo; p.design.fontPairingId = "regal"; p.design.paletteId = t.palettes[1].id; },
};
const serveUrl = await getServeUrl(); const browser = await getBrowser(); const puppeteerInstance = await openBrowser("chrome", { ...browser }); const list = templates.filter((x) => !only.length || only.includes(x.id)); const W = 216; const H = 384;
try {
  for (let n = 0; n < list.length; n += 5) {
    const cells = [];
    for (const [r, t] of list.slice(n, n + 5).entries()) {
      const project = sampleProject(t.id); variants[variant](project, t); const inputProps = { project, silent: true };
      const composition = await selectComposition({ serveUrl, id: "Invitation", inputProps, puppeteerInstance, ...browser }); const scenes = buildTimeline(t, project).scenes; const seen = new Set();
      for (const s of scenes) { if (seen.has(s.kind)) continue; seen.add(s.kind); const { buffer } = await renderStill({ composition, serveUrl, inputProps, puppeteerInstance, ...browser, frame: s.hold, scale: 0.2, imageFormat: "jpeg", jpegQuality: 90 }); cells.push({ input: buffer, left: (seen.size - 1) * (W + 6), top: r * (H + 6) }); }
    }
    const file = path.join(folder, `${variant}-${list[n].id}.jpg`); await sharp({ create: { width: 7 * (W + 6), height: Math.min(5, list.length - n) * (H + 6), channels: 3, background: "#888" } }).composite(cells).jpeg({ quality: 86 }).toFile(file); console.log(file);
  }
} finally { await puppeteerInstance.close({ silent: true }); }
process.exit(0);
