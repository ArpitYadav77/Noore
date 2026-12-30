// Synthesises the original background tracks from scratch (no samples, no third-party recordings),
// so the library is free of licensing questions. Output: public/music/*.mp3
import { mkdir, writeFile, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SR = 44100;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const hz = (semi, base = 220) => base * 2 ** (semi / 12);

class Mix {
  constructor(sec) { this.n = Math.floor(sec * SR); this.l = new Float32Array(this.n); this.r = new Float32Array(this.n); }
  add(i, v, pan = 0) { i %= this.n; this.l[i] += v * (1 - Math.max(0, pan)); this.r[i] += v * (1 + Math.min(0, pan)); } // wraps, so tracks loop seamlessly
}
/** Karplus-Strong plucked string. bright 0..1, buzz adds the sitar/tanpura jawari shimmer. */
function pluck(m, t, f, { dur = 2.5, gain = 0.3, bright = 0.5, buzz = 0, pan = 0, slide = 0 } = {}) {
  const size = Math.max(2, Math.floor(SR / f)); const buf = new Float32Array(size);
  let lp = 0; for (let i = 0; i < size; i++) { lp += (rnd() * 2 - 1 - lp) * (0.15 + bright * 0.8); buf[i] = lp; }
  const decay = 0.5 ** (1 / (f * dur * 0.32)); const start = Math.floor(t * SR); let p = 0; let prev = 0;
  for (let i = 0; i < dur * SR; i++) {
    const cur = buf[p]; const nxt = buf[(p + 1) % size];
    buf[p] = decay * (cur * 0.5 + nxt * 0.5); p = (p + 1) % size;
    let s = cur; if (buzz) s = Math.tanh(cur * (1 + buzz * 5)) * 0.6 + (s - prev) * buzz * 0.8;
    prev = cur;
    const env = Math.min(1, i / 60) * Math.min(1, (dur * SR - i) / 4000);
    m.add(start + i, s * gain * env, pan);
  }
}
function tone(m, t, f, { dur = 3, gain = 0.1, harm = [1, 0.3, 0.1], att = 0.5, rel = 1, pan = 0, vib = 0 } = {}) {
  const start = Math.floor(t * SR); const N = dur * SR;
  for (let i = 0; i < N; i++) {
    const x = i / SR; const env = Math.min(1, x / att) * Math.min(1, (dur - x) / rel);
    const ph = 2 * Math.PI * f * x + vib * Math.sin(2 * Math.PI * 5 * x) * Math.min(1, x);
    let s = 0; for (let h = 0; h < harm.length; h++) s += harm[h] * Math.sin(ph * (h + 1));
    m.add(start + i, s * gain * env, pan);
  }
}
/** Struck bar: piano / santoor-like, fast attack with exponential decay. */
function strike(m, t, f, { dur = 2.5, gain = 0.15, pan = 0, metal = 0 } = {}) {
  const start = Math.floor(t * SR);
  for (let i = 0; i < dur * SR; i++) {
    const x = i / SR; const w = 2 * Math.PI * f * x;
    const s = Math.sin(w) * Math.exp(-x * 1.8) + 0.45 * Math.sin(2 * w) * Math.exp(-x * 3) + 0.2 * Math.sin(3.003 * w) * Math.exp(-x * 5) + metal * Math.sin(5.4 * w) * Math.exp(-x * 7);
    m.add(start + i, s * gain * Math.min(1, i / 90) * Math.min(1, (dur - x) / 0.2), pan);
  }
}
function drum(m, t, kind, gain = 0.4) {
  const start = Math.floor(t * SR);
  const [f0, f1, dec] = kind === "dha" ? [150, 78, 5] : kind === "na" ? [410, 395, 16] : [260, 240, 30];
  let ph = 0;
  for (let i = 0; i < 0.7 * SR; i++) {
    const x = i / SR; ph += (2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-x * 14))) / SR;
    let s = Math.sin(ph) * Math.exp(-x * dec);
    if (kind !== "dha") s += 0.4 * Math.sin(ph * 2.01) * Math.exp(-x * dec * 1.3);
    if (x < 0.012) s += (rnd() * 2 - 1) * 0.35 * (1 - x / 0.012);
    m.add(start + i, s * gain, kind === "na" ? 0.15 : -0.1);
  }
}
function reverb(m, wet = 0.25, size = 1) {
  for (const [ch, off] of [[m.l, 0], [m.r, 23]]) {
    const dry = Float32Array.from(ch); const sum = new Float32Array(m.n);
    for (const d0 of [1557, 1617, 1491, 1422, 1277, 1356]) {
      const d = Math.floor((d0 + off) * size); const b = new Float32Array(d); let p = 0; let lp = 0;
      for (let pass = 0; pass < 2; pass++) for (let i = pass ? 0 : Math.max(0, m.n - SR * 3); i < m.n; i++) { // prime the tail for the loop point
        const o = b[p]; lp = o * 0.7 + lp * 0.3; b[p] = dry[i] + lp * 0.84; p = (p + 1) % d; if (pass) sum[i] += o / 6;
      }
    }
    for (const d of [225, 556]) { const b = new Float32Array(d); let p = 0; for (let i = 0; i < m.n; i++) { const o = b[p]; const x = sum[i]; b[p] = x + o * 0.5; sum[i] = o - x * 0.5; p = (p + 1) % d; } }
    for (let i = 0; i < m.n; i++) ch[i] = dry[i] * (1 - wet * 0.4) + sum[i] * wet;
  }
}
const tanpura = (m, base, bar, gain = 0.1) => { for (let t = 0; t < m.n / SR - 0.01; t += bar) [[-5, 0], [0, 0.25], [0, 0.5], [-12, 0.75]].forEach(([s, o], i) => pluck(m, t + o * bar, hz(s, base), { dur: bar * 1.6, gain, bright: 0.5, buzz: 0.5, pan: i % 2 ? 0.4 : -0.4 })); };

/** Melody as [scale degree semitone | null, beats]. */
const play = (notes, beat, fn) => { let t = 0; for (const [s, b] of notes) { if (s !== null) fn(t, s, b * beat); t += b * beat; } };

const tracks = {
  // Yaman-flavoured scale: 0 2 4 6 7 9 11
  "morning-raga"() {
    const beat = 0.75, m = new Mix(64 * beat), base = 146.83; tanpura(m, base, 4 * beat, 0.09);
    play([[4, 2], [6, 1], [7, 1], [11, 3], [9, 1], [7, 2], [6, 1], [4, 1], [2, 2], [0, 2], [2, 1], [4, 1], [6, 2], [9, 1], [7, 1], [6, 1], [7, 1], [4, 4],
      [7, 1], [9, 1], [11, 2], [12, 3], [11, 1], [9, 1], [11, 1], [7, 2], [6, 1], [7, 1], [9, 2], [6, 1], [4, 1], [2, 2], [4, 1], [2, 1], [0, 2], [-1, 1], [2, 1], [0, 8]], beat,
      (t, s, d) => { pluck(m, t, hz(s, base * 2), { dur: Math.min(3.4, d + 1.4), gain: 0.3, bright: 0.75, buzz: 0.35 }); if (d > 1.2) pluck(m, t + d / 2, hz(s, base * 2), { dur: 1.6, gain: 0.1, bright: 0.5, buzz: 0.3, pan: 0.3 }); });
    reverb(m, 0.32); return m;
  },
  "shehnai-courtyard"() {
    const beat = 0.6, m = new Mix(80 * beat), base = 146.83; tanpura(m, base, 4 * beat, 0.07);
    const lead = { harm: [0.5, 0.8, 0.55, 0.4, 0.22, 0.12], att: 0.09, rel: 0.16, gain: 0.055, vib: 0.25 };
    play([[null, 8], [7, 3], [9, 1], [7, 2], [4, 2], [5, 2], [4, 1], [2, 1], [0, 4], [0, 1], [2, 1], [4, 2], [7, 3], [5, 1], [4, 6], [null, 2], [9, 2], [12, 2], [11, 1], [9, 1], [7, 2], [9, 1], [7, 1], [5, 1], [4, 1], [2, 4], [4, 1], [5, 1], [7, 2], [4, 2], [2, 2], [0, 10]], beat,
      (t, s, d) => tone(m, t, hz(s, base * 2), { ...lead, dur: d + 0.12 }));
    for (let b = 8; b < 78; b += 8) [["dha", 0], ["na", 1], ["tin", 1.5], ["na", 2], ["dha", 3], ["dha", 4], ["na", 5], ["tin", 5.5], ["tin", 6], ["na", 7]].forEach(([k, o]) => drum(m, (b + o) * beat, k, k === "dha" ? 0.26 : 0.1));
    reverb(m, 0.3, 1.1); return m;
  },
  "santoor-garden"() {
    const beat = 0.3, m = new Mix(160 * beat), base = 293.66; const chords = [[0, 4, 7, 12], [9, 12, 16, 7], [5, 9, 12, 17], [7, 11, 14, 5]];
    for (let bar = 0; bar < 20; bar++) { const c = chords[bar % 4]; const t = bar * 8 * beat;
      [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, i) => strike(m, t + i * beat, hz(c[k] % 24, base), { gain: i ? 0.09 : 0.13, dur: 2, metal: 0.12, pan: k / 3 - 0.5 }));
      tone(m, t, hz(c[0] - 24, base), { dur: 8 * beat, gain: 0.09, harm: [1, 0.2], att: 0.2, rel: 0.6 });
      if (bar >= 4 && bar < 19) strike(m, t + (bar % 2 ? 2 : 0) * beat, hz([16, 14, 12, 11, 12, 16, 19, 14][bar % 8] , base), { gain: 0.12, dur: 3 }); }
    reverb(m, 0.35, 1.1); return m;
  },
  "piano-vows"() {
    const beat = 0.5, m = new Mix(96 * beat), base = 261.63; const ch = [[0, 4, 7], [-5, 2, 11], [-3, 0, 4], [-7, 0, 9]];
    const mel = [[7, 3], [4, 1], [2, 2], [null, 2], [4, 2], [2, 1], [0, 1], [0, 3], [null, 1]];
    for (let bar = 0; bar < 24; bar++) { const c = ch[bar % 4], t = bar * 4 * beat; strike(m, t, hz(c[0] - 12, base), { gain: 0.17, dur: 3.4 });
      [0, 1, 2, 1].forEach((k, i) => strike(m, t + i * beat, hz(c[k], base), { gain: 0.07, dur: 1.8, pan: -0.25 }));
      tone(m, t, hz(c[0], base), { dur: 4 * beat + 0.8, gain: 0.022, harm: [1, 0.5, 0.3, 0.1], att: 1, rel: 0.9, pan: 0.3 }); tone(m, t, hz(c[2], base), { dur: 4 * beat + 0.8, gain: 0.018, harm: [1, 0.4, 0.2], att: 1, rel: 0.9, pan: -0.3 }); }
    for (let r = 1; r < 6; r++) play(mel, beat, (t, s, d) => strike(m, r * 16 * beat + t, hz(s + 12, base), { gain: 0.14, dur: Math.max(2, d + 1), pan: 0.15 }));
    reverb(m, 0.34, 1.2); return m;
  },
  "baraat-lights"() {
    const beat = 0.5, m = new Mix(96 * beat), base = 146.83; tanpura(m, base, 8 * beat, 0.045);
    for (let b = 0; b < 96; b += 4) { [["dha", 0], ["na", 0.75], ["dha", 1.5], ["na", 2], ["tin", 2.5], ["dha", 3], ["na", 3.5]].forEach(([k, o]) => drum(m, (b + o) * beat, k, k === "dha" ? 0.34 : 0.13)); }
    const riff = [[0, 0.5], [4, 0.5], [5, 0.5], [7, 1], [8, 0.5], [7, 1], [5, 0.5], [4, 0.5], [5, 0.5], [4, 0.5], [1, 1], [0, 1]];
    for (let r = 1; r < 12; r++) play(riff, beat, (t, s) => { const o = r % 4 === 3 ? 12 : 0; pluck(m, r * 8 * beat + t, hz(s + o, base * 2), { dur: 1.3, gain: 0.24, bright: 0.85, buzz: 0.25, pan: -0.1 }); });
    reverb(m, 0.2, 0.9); return m;
  },
  "starlit-ambient"() {
    const m = new Mix(48), base = 220; const ch = [[0, 7, 14, 16], [-4, 3, 7, 15], [-7, 0, 9, 12], [-2, 5, 14, 17]];
    for (let i = 0; i < 6; i++) ch[i % 4].forEach((s, k) => tone(m, i * 8, hz(s, base / 2), { dur: 10, gain: 0.05, harm: [1, 0.35, 0.18, 0.06], att: 3, rel: 3.5, pan: k / 2 - 0.75, vib: 0.05 }));
    for (let i = 0; i < 44; i++) strike(m, i * 1.09, hz([12, 14, 16, 19, 21, 24][Math.floor(rnd() * 6)], base), { gain: 0.03 + rnd() * 0.04, dur: 3, metal: 0.2, pan: rnd() * 1.4 - 0.7 });
    reverb(m, 0.5, 1.3); return m;
  },
};
const dir = path.join(root, "public/music"); await mkdir(dir, { recursive: true });
const run = promisify(execFile);
for (const [id, make] of Object.entries(tracks)) {
  const m = make(); let peak = 0; for (let i = 0; i < m.n; i++) peak = Math.max(peak, Math.abs(m.l[i]), Math.abs(m.r[i]));
  const g = 0.86 / peak; const b = Buffer.alloc(44 + m.n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + m.n * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(m.n * 4, 40);
  for (let i = 0; i < m.n; i++) { b.writeInt16LE(Math.round(Math.tanh(m.l[i] * g) * 32000), 44 + i * 4); b.writeInt16LE(Math.round(Math.tanh(m.r[i] * g) * 32000), 46 + i * 4); }
  const wav = path.join(dir, `${id}.wav`); await writeFile(wav, b);
  await run(process.execPath, [path.join(root, "node_modules/@remotion/cli/remotion-cli.js"), "ffmpeg", "-y", "-i", wav, "-b:a", "128k", path.join(dir, `${id}.mp3`)], { cwd: root });
  await rm(wav); console.log(id, (m.n / SR).toFixed(1) + "s");
}
