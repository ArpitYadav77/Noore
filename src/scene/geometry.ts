import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Everything in the courtyard is modelled here in code. No downloaded models or textures. */
export function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

/** The scalloped arch from the NOORÉ logo. */
export function archPath(p: THREE.Path, half: number, base: number, spring: number, apex: number) {
  const h = apex - spring; p.moveTo(-half, base); p.lineTo(-half, spring);
  p.bezierCurveTo(-half, spring + 0.26 * h, -0.84 * half, spring + 0.4 * h, -0.6 * half, spring + 0.33 * h); p.bezierCurveTo(-0.6 * half, spring + 0.72 * h, -0.2 * half, spring + 0.7 * h, 0, apex);
  p.bezierCurveTo(0.2 * half, spring + 0.7 * h, 0.6 * half, spring + 0.72 * h, 0.6 * half, spring + 0.33 * h); p.bezierCurveTo(0.84 * half, spring + 0.4 * h, half, spring + 0.26 * h, half, spring); p.lineTo(half, base);
  return p;
}
export function facade(width: number, height: number, half: number, spring: number, apex: number, depth: number) {
  const s = new THREE.Shape(); s.moveTo(-width / 2, 0); s.lineTo(width / 2, 0); s.lineTo(width / 2, height); s.lineTo(-width / 2, height); s.closePath();
  s.holes.push(archPath(new THREE.Path(), half, 0.001, spring, apex));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 18 }).translate(0, 0, -depth / 2);
}
class Polyline extends THREE.Curve<THREE.Vector3> { constructor(private pts: THREE.Vector3[]) { super(); } getPoint(t: number, out = new THREE.Vector3()) { const x = t * (this.pts.length - 1); const i = Math.min(this.pts.length - 2, Math.floor(x)); return out.lerpVectors(this.pts[i], this.pts[i + 1], x - i); } }
export function archTrim(half: number, spring: number, apex: number, z: number, radius: number) { const pts = archPath(new THREE.Path(), half, 0, spring, apex).getPoints(26).map((q) => new THREE.Vector3(q.x, q.y, z)); return new THREE.TubeGeometry(new Polyline(pts), 150, radius, 6); }

/** A turned pillar. Fluting and lotus petals are carved by displacing the surface along its normal. */
export function pillar(height: number) {
  const key: [number, number][] = [[0, 0.34], [0.05, 0.34], [0.055, 0.27], [0.09, 0.31], [0.15, 0.25], [0.18, 0.18], [0.2, 0.21], [0.22, 0.165], [0.5, 0.15], [0.76, 0.14], [0.78, 0.19], [0.8, 0.15], [0.86, 0.2], [0.93, 0.31], [0.94, 0.27], [0.95, 0.34], [1, 0.34]];
  const rows = 96, pts: THREE.Vector2[] = []; for (let i = 0; i <= rows; i++) { const t = i / rows; const k = Math.max(1, key.findIndex(([a]) => a >= t)); const [a, ra] = key[k - 1], [b, rb] = key[k]; const f = (t - a) / (b - a || 1); pts.push(new THREE.Vector2(ra + (rb - ra) * f * f * (3 - 2 * f), t * height)); }
  const g = new THREE.LatheGeometry(pts, 56); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / height, z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); let d = 0; if (y > 0.22 && y < 0.76) d = -0.014 * Math.pow(Math.abs(Math.cos(a * 8 + y * 5)), 2.2); else if (y > 0.09 && y < 0.18) d = 0.03 * (Math.abs(Math.sin(a * 6)) - 0.5) * Math.sin(((y - 0.09) / 0.09) * Math.PI); else if (y > 0.86 && y < 0.93) d = 0.045 * (Math.abs(Math.sin(a * 6)) - 0.5) * Math.sin(((y - 0.86) / 0.07) * Math.PI); p.setX(i, x * (1 + d / r)); p.setZ(i, z * (1 + d / r)); }
  g.computeVertexNormals(); return g;
}
export function onionDome(radius: number, ribs = 14) {
  const prof: [number, number][] = [[0.9, 0], [0.98, 0.05], [0.86, 0.1], [1.0, 0.24], [1.04, 0.42], [0.92, 0.68], [0.66, 0.92], [0.34, 1.1], [0.12, 1.24], [0.05, 1.36], [0.09, 1.42], [0.03, 1.48], [0.06, 1.55], [0.001, 1.72]];
  const curve = new THREE.CatmullRomCurve3(prof.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal"); const g = new THREE.LatheGeometry(curve.getPoints(38).map((q) => new THREE.Vector2(Math.max(0, q.x) * radius, q.y * radius)), 52); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i) / radius; const k = 1 + 0.035 * Math.abs(Math.sin((Math.atan2(z, x) * ribs) / 2)) * THREE.MathUtils.smoothstep(y, 0.1, 0.4) * (1 - THREE.MathUtils.smoothstep(y, 0.9, 1.2)); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g;
}
/** One rib of the open canopy. Moonlight falls between them. */
export const rib = (radius: number, height: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1, 0], [1.05, 0.2], [0.93, 0.5], [0.6, 0.78], [0.22, 0.93], [0.02, 1.08]].map(([x, y]) => new THREE.Vector3(x * radius, y * height, 0))), 30, 0.032, 6);
export const merlon = () => { const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.bezierCurveTo(0.17, 0.14, 0.09, 0.2, 0, 0.33); s.bezierCurveTo(-0.09, 0.2, -0.17, 0.14, -0.13, 0); return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.04); };

/** Ruffled marigold head: a sphere displaced into rings of petals. */
export function marigold() { const g = new THREE.SphereGeometry(1, 11, 6); const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x), e = Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)); const k = 0.86 + 0.2 * Math.abs(Math.sin(a * 3.5 + Math.round(e * 5) * 1.3)); p.setXYZ(i, v.x * k, v.y * 0.72, v.z * k); } g.computeVertexNormals(); return g; }
export const petal = () => { const g = new THREE.PlaneGeometry(1, 1.35, 3, 4); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / 1.35 + 0.5; const w = Math.sqrt(Math.max(0, Math.sin(Math.min(1, y * 0.92 + 0.08) * Math.PI))); p.setX(i, x * w); p.setZ(i, 0.35 * x * x + 0.28 * (y - 0.5) * (y - 0.5)); } g.computeVertexNormals(); return g; };
export const diya = () => new THREE.LatheGeometry([[0.001, 0], [0.055, 0], [0.09, 0.025], [0.118, 0.07], [0.124, 0.085], [0.11, 0.08], [0.08, 0.045], [0.001, 0.035]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
/** The square stepped fire pit used for a havan. */
export function kund() { const steps = [[0.92, 0, 0.13], [0.78, 0.13, 0.13], [0.64, 0.26, 0.15]].flatMap(([r, y, h]) => { const inner = r === 0.64 ? 0.46 : 0; const s = new THREE.Shape(); const q = r / Math.SQRT2 * 1.18; s.moveTo(-q, -q); s.lineTo(q, -q); s.lineTo(q, q); s.lineTo(-q, q); s.closePath(); if (inner) { const o = new THREE.Path(); o.moveTo(-inner, -inner); o.lineTo(-inner, inner); o.lineTo(inner, inner); o.lineTo(inner, -inner); o.closePath(); s.holes.push(o); } return new THREE.ExtrudeGeometry(s, { depth: h - 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y + 0.015, 0); }); return mergeGeometries(steps)!; }

/** Positions for the flower garlands: swags across the arch, spirals on the pillars and hanging strings. */
export function garlands(half: number, top: number, front: number, pillars: [number, number][], height: number) {
  const out: { p: THREE.Vector3; s: number; tone: number }[] = []; const q = rng(5); const add = (x: number, y: number, z: number, s: number, tone: number) => out.push({ p: new THREE.Vector3(x + (q() - 0.5) * 0.02, y + (q() - 0.5) * 0.02, z + (q() - 0.5) * 0.02), s: s * (0.9 + q() * 0.25), tone });
  const W = half * 2, N = 5; for (let k = 0; k < N; k++) for (let i = 0; i < 26; i++) { const t = i / 26; add(-half + ((k + t) * W) / N, top - Math.sin(t * Math.PI) * 0.42, front + 0.06, 0.07, i % 6 < 3 ? 0 : 1); }
  for (let k = 0; k <= N; k++) { const n = k === 0 || k === N ? 30 : 9; for (let i = 0; i < n; i++) add(-half + (k * W) / N, top - 0.06 - i * 0.105, front + 0.09, i === n - 1 ? 0.085 : 0.062, i % 5 === 4 ? 1 : 0); }
  for (const [x, z] of pillars) for (let i = 0; i < 150; i++) { const t = i / 150, a = t * Math.PI * 2 * 5.5; add(x + Math.cos(a) * 0.2, 0.3 + height * (0.2 + 0.58 * t), z + Math.sin(a) * 0.2, 0.05, i % 9 < 6 ? 0 : 1); }
  return out;
}
/** A carved lotus boss, displaced from a flattened sphere. */
export const rosette = () => { const g = new THREE.SphereGeometry(1, 48, 10).rotateX(Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), a = Math.atan2(y, x); const k = 1 - 0.24 * r * (1 - Math.abs(Math.cos(a * 4))); p.setXYZ(i, x * k, y * k, p.getZ(i) * 0.24 + (r < 0.36 ? 0.16 : 0.07 * Math.abs(Math.cos(a * 4)))); } g.computeVertexNormals(); return g; };
