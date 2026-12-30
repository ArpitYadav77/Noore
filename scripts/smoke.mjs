// End-to-end check: pages, uploads, validation, a real MP4, payment lock, owner approval, cancel, retry, ownership, delete.
// Starts its own copy of the built site with separate data and email switched off, so real orders and inboxes are never touched.
import { spawn } from "node:child_process"; import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"; import os from "node:os"; import path from "node:path"; import jsQR from "jsqr"; import sharp from "sharp";
import { register } from "tsx/esm/api";
const unregister = register(); const { createProject } = await import("../src/lib/project.ts"); const { templates } = await import("../src/lib/catalog.ts"); await unregister();
const base = "http://localhost:3111"; let cookie = ""; let failed = 0;
const check = (name, ok, detail = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? `  ${detail}` : ""}`); if (!ok) failed++; };
const call = async (path, init = {}, anonymous = false) => { const res = await fetch(base + path, { ...init, headers: { ...(cookie && !anonymous ? { cookie } : {}), ...init.headers } }); const c = res.headers.get("set-cookie"); if (c && !anonymous) cookie = c.split(";")[0]; return res; };
const json = (path, method, body) => call(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (id, test, seconds) => { const seen = new Set(); const end = Date.now() + seconds * 1000; let j; do { j = await (await call(`/api/renders/${id}`)).json(); seen.add(j.status); if (test(j)) break; await sleep(500); } while (Date.now() < end); return { job: j, seen: [...seen] }; };

const data = await mkdtemp(path.join(os.tmpdir(), "noore-test-")); const passcode = crypto.randomUUID();
// A customer who paid for one invitation before the lifetime pass replaced single prices.
const old = { ownerId: crypto.randomUUID(), project: createProject("minimal-luxury"), pay: crypto.randomUUID() }; old.project.events = old.project.events.slice(0, 1); await mkdir(path.join(data, "payments"));
await writeFile(path.join(data, "payments", `${old.pay}.json`), JSON.stringify({ id: old.pay, ref: "NR-OLDPAY", ownerId: old.ownerId, projectId: old.project.id, templateId: "royal-maharaja", title: "Old order", amount: 99, status: "paid", utr: "323456789012", createdAt: new Date().toISOString() }));
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3111"], { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, DATA_DIR: data, EMAIL_PROVIDER: "off", OWNER_PASSCODE: passcode, UPI_ID: "test@upi", UPI_NAME: "Test Payee", RENDER_PROVIDER: "local" } });
process.on("exit", () => server.kill());
for (let i = 0; ; i++) { try { await fetch(base); break; } catch { if (i > 60) { console.error("The site did not start. Run npm run build first."); process.exit(1); } await sleep(500); } }

const pages = ["/", "/templates", "/about", "/contact", "/faq", "/my-creations", "/studio/new", "/checkout", "/checkout?plan=pass", "/biodata", "/owner", ...templates.map((t) => `/templates/${t.id}`)];
const statuses = await Promise.all(pages.map(async (p) => [p, (await call(p)).status])); check(`${pages.length} pages answer`, statuses.every(([, s]) => s === 200), statuses.filter(([, s]) => s !== 200).join(" "));
check("unknown page and template are 404", (await call("/nope")).status === 404 && (await call("/templates/nope")).status === 404 && (await call("/i/nope")).status === 404);

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const send = (bytes, name) => { const f = new FormData(); f.append("file", new Blob([bytes]), name); return call("/api/uploads", { method: "POST", body: f }); };
const up = await send(png, "a.png"); const { url } = await up.json(); check("photo upload", up.ok && (await call(url)).ok, url); check("a file that is not a photo is refused", (await send(Buffer.from("<script>alert(1)</script>".repeat(4)), "x.png")).status >= 400);

const project = createProject("minimal-luxury"); project.events = project.events.slice(0, 1); project.couple.photo = url;
check("invalid project is refused", (await json("/api/renders", "POST", { project: { ...project, templateId: "x" }, settings: { quality: "light" } })).status >= 400);
check("missing name is refused", (await json("/api/renders", "POST", { project: { ...project, couple: { ...project.couple, bride: "" } }, settings: { quality: "light" } })).status === 422);
const quality = process.env.QUALITY ?? "light"; const t0 = Date.now(); const start = await json("/api/renders", "POST", { project, settings: { quality } }); const job = await start.json(); check("render accepted", start.status === 202 && !!job.id);
check("file is not offered before it exists", !job.media && (await call(`/api/renders/${job.id}/file`)).status >= 400);
const second = await (await json("/api/renders", "POST", { project, settings: { quality } })).json(); check("render ids are unique and extra jobs queue", second.id !== job.id && second.status === "queued", second.message);
const gone = await (await call(`/api/renders/${second.id}/cancel`, { method: "POST" })).json(); check("queued job can be cancelled", gone.status === "cancelled");
// A second visitor makes a video in another design. It is used to check the lifetime pass on a different device.
const visitor = async (first) => { let jar = ""; const go = async (p, init = {}) => { const res = await fetch(base + p, { ...init, headers: { ...(jar ? { cookie: jar } : {}), "Content-Type": "application/json" } }); const c = res.headers.get("set-cookie"); if (c) jar = c.split(";")[0]; return res; }; const res = await go(...first); return { go, res, body: await res.json() }; };
const other = createProject("royal-maharaja"); other.events = other.events.slice(0, 1); const guest = await visitor(["/api/renders", { method: "POST", body: JSON.stringify({ project: other, settings: { quality } }) }]); check("a second visitor can queue a video", guest.res.status === 202);
const asOld = (p, init = {}) => fetch(base + p, { ...init, headers: { cookie: `studio_owner=${old.ownerId}`, "Content-Type": "application/json" } }); const oldJob = await (await asOld("/api/renders", { method: "POST", body: JSON.stringify({ project: old.project, settings: { quality } }) })).json();
const { job: done, seen } = await until(job.id, (j) => ["completed", "failed", "cancelled"].includes(j.status), 240); check("video completes", done.status === "completed", `${((Date.now() - t0) / 1000).toFixed(0)}s, ${seen.join(" > ")} ${done.error ?? ""}`);
if (done.media) {
  const raw = (id = job.id, anon = false) => call(`/api/renders/${id}/file`, {}, anon);
  check("unpaid video is locked everywhere", done.media.url === "" && done.access.due === 59 && (await raw()).status === 402 && (await raw(job.id, true)).status === 402 && (await call(`/i/${job.id}`, {}, true)).status === 404);
  const pay = await (await json("/api/payments", "POST", { plan: "pass", amount: 1 })).json(); const px = await sharp(Buffer.from(pay.qr.split(",")[1], "base64")).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const code = (jsQR.default ?? jsQR)(new Uint8ClampedArray(px.data), px.info.width, px.info.height)?.data ?? "";
  check("QR code asks for the exact price", pay.amount === 59 && /pa=test@upi/.test(code) && /am=59\.00/.test(code) && code.includes(pay.ref), code);
  check("strangers cannot open a payment, and single videos are not sold", (await call("/api/payments/" + pay.id, {}, true)).status === 404 && (await call("/api/payments", { method: "POST", body: JSON.stringify({ videoId: job.id }) })).status === 400);
  check("a wrong UPI reference is refused", (await json(`/api/payments/${pay.id}`, "POST", { utr: "123", name: "A", phone: "9999999999" })).status === 400);
  const claimed = await (await json(`/api/payments/${pay.id}`, "POST", { utr: "1234 5678 9012", name: "Test", phone: "99999 99999", status: "paid" })).json(); check("claiming a payment does not unlock the video", claimed.status === "checking" && (await raw()).status === 402);
  const owner = async (method, body, auth) => fetch(base + "/api/owner/payments", { method, headers: { "Content-Type": "application/json", ...(auth ? { cookie: auth } : {}) }, body: body && JSON.stringify(body) }); const signIn = (p) => fetch(base + "/api/owner/session", { method: "POST", body: JSON.stringify({ passcode: p }) });
  check("only the owner can confirm payments", (await owner("GET")).status === 401 && (await owner("POST", { id: pay.id, status: "paid" }, cookie)).status === 401 && (await owner("GET", null, "noore_owner=9999999999.abc")).status === 401 && (await signIn("wrong-passcode")).status === 401);
  const auth = (await signIn(passcode)).headers.get("set-cookie")?.split(";")[0]; const list = await (await owner("GET", null, auth)).json(); check("owner sees the payment", list.payments?.[0]?.utr === "123456789012" && !("ownerId" in list.payments[0]));
  await owner("POST", { id: pay.id, status: "rejected" }, auth); check("rejected payment stays locked", (await raw()).status === 402 && (await (await call(`/api/payments/${pay.id}`)).json()).status === "rejected");
  await json(`/api/payments/${pay.id}`, "POST", { utr: "123456789013", name: "Test", phone: "9999999999" }); await owner("POST", { id: pay.id, status: "paid" }, auth); check("confirmed payment unlocks the video", (await (await call(`/api/renders/${job.id}`)).json()).access.state === "paid" && (await raw()).status === 200 && (await json("/api/payments", "POST", { plan: "pass" })).status === 409);
  const f = await call(`/api/renders/${job.id}/file?download=1`); const b = Buffer.from(await f.arrayBuffer()); check("download is a real MP4", b.subarray(4, 8).toString() === "ftyp" && b.length === done.media.bytes && /attachment/.test(f.headers.get("content-disposition") ?? ""), `${(b.length / 1e6).toFixed(1)} MB, ${done.media.width}x${done.media.height}, ${done.media.durationSeconds}s`);
  const r = await call(`/api/renders/${job.id}/file`, { headers: { Range: "bytes=0-99" } }); check("seeking works", r.status === 206 && (await r.arrayBuffer()).byteLength === 100); check("share page opens", (await call(`/i/${job.id}`, {}, true)).ok);

  const post = (body) => ({ method: "POST", body: JSON.stringify(body) }); const buyer = await visitor(["/api/payments", post({ plan: "pass", amount: 1 })]); const pass = buyer.body; check("lifetime pass costs exactly 59", pass.amount === 59 && pass.kind === "pass" && !!pass.ref);
  const mine = await buyer.go("/api/payments", post({ plan: "pass" })); check("asking twice does not create two payments", (await mine.json()).id === pass.id);
  await buyer.go(`/api/payments/${pass.id}`, post({ utr: "223456789012", name: "Buyer", phone: "98888 77777", status: "paid" }));
  let gj; for (let i = 0; i < 240; i++) { gj = await (await guest.go(`/api/renders/${guest.body.id}`)).json(); if (["completed", "failed"].includes(gj.status)) break; await sleep(500); } const file = () => guest.go(`/api/renders/${guest.body.id}/file`); const restore = (code, phone) => guest.go("/api/payments/restore", post({ code, phone }));
  check("another design is locked without a pass", gj.status === "completed" && gj.access.due > 0 && (await file()).status === 402);
  check("an unconfirmed pass cannot be used", (await restore(pass.ref, "9888877777")).status >= 400 && (await file()).status === 402);
  await owner("POST", { id: pass.id, status: "paid" }, auth);
  check("wrong code or number is refused", (await restore("ZZZZZZZZ", "9888877777")).status >= 400 && (await restore(pass.ref, "9000000000")).status >= 400 && (await file()).status === 402);
  check("the pass opens on another device and unlocks the design", (await restore(pass.ref.toLowerCase(), "+91 98888 77777")).status === 204 && (await file()).status === 200 && (await (await guest.go(`/api/renders/${guest.body.id}`)).json()).access.pass === true);
  check("a pass holder is not charged again", (await guest.go("/api/payments", post({ plan: "pass" }))).status === 409 && (await buyer.go("/api/payments", post({ plan: "pass" }))).status === 409);
  await owner("POST", { id: pass.id, status: "rejected" }, auth); check("a withdrawn pass locks again", (await file()).status === 402); await guest.go(`/api/renders/${guest.body.id}`, { method: "DELETE" });
}
let oj; for (let i = 0; i < 240; i++) { oj = await (await asOld(`/api/renders/${oldJob.id}`)).json(); if (["completed", "failed"].includes(oj.status)) break; await sleep(500); } check("an old single payment still unlocks its invitation", oj.access?.state === "paid" && (await asOld(`/api/renders/${oldJob.id}/file`)).status === 200, oj.error ?? ""); await asOld(`/api/renders/${oldJob.id}`, { method: "DELETE" });
check("strangers cannot delete or retry", (await call(`/api/renders/${job.id}`, { method: "DELETE" }, true)).status >= 400);
const again = await call(`/api/renders/${second.id}/retry`, { method: "POST" }); check("cancelled job can be retried", again.ok);
await until(second.id, (j) => j.status === "rendering" && j.progress > 0.05, 60); await call(`/api/renders/${second.id}/cancel`, { method: "POST" }); await sleep(2500); const after = await (await call(`/api/renders/${second.id}`)).json(); check("running job stops and stays cancelled", after.status === "cancelled" && !after.media);
for (const id of [job.id, second.id]) await call(`/api/renders/${id}`, { method: "DELETE" }); check("deleted video is gone", (await call(`/api/renders/${job.id}`)).status === 404);
check("contact form saves a message", (await json("/api/contact", "POST", { name: "Test", email: "test@example.com", phone: "", message: "Hello there" })).status === 204);
check("contact form validates", (await json("/api/contact", "POST", { name: "", email: "x", message: "" })).status >= 400);
console.log(failed ? `${failed} checks failed` : "All checks passed"); server.kill(); await new Promise((r) => { server.once("exit", r); setTimeout(r, 3000); }); await rm(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {}); process.exit(failed ? 1 : 0);
