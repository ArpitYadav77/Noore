import * as THREE from "three";
import { rng } from "./geometry";
import { NOISE } from "./glsl";
import { Pass, target } from "./pass";

/** Tiling noise, made once. Reading it is far cheaper than computing noise for every pixel of every frame. */
export function noiseTexture() {
  const N = 256, data = new Uint8Array(N * N * 4); const layer = (cells: number, seed: number) => { const q = rng(seed); const g = Float32Array.from({ length: cells * cells }, () => q()); return (x: number, y: number) => { const u = (x / N) * cells, v = (y / N) * cells; const i = Math.floor(u), j = Math.floor(v); let f = u - i, h = v - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const at = (a: number, b: number) => g[(a % cells) + (b % cells) * cells]; return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h; }; };
  const stack = (from: number, seed: number) => { const l = [0, 1, 2, 3].map((k) => layer(from << k, seed + k * 7)); return (x: number, y: number) => l[0](x, y) * 0.5 + l[1](x, y) * 0.27 + l[2](x, y) * 0.15 + l[3](x, y) * 0.08; }; const c = [stack(8, 3), stack(8, 101), stack(4, 57), stack(16, 211)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = 0; k < 4; k++) data[(y * N + x) * 4 + k] = c[k](x, y) * 255;
  const t = new THREE.DataTexture(data, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** Height field of the courtyard slabs, shared by the vertex displacement and the baked relief. */
export const FIELD = /* glsl */ `
vec2 slab(vec2 p){ p/=1.15; float row=floor(p.y); p.x+=.5*mod(row,2.); return p; }
float low(vec2 p){ return fbm2(p*.42+7.3); }
float height(vec2 p){ vec2 q=slab(p); vec2 id=floor(q),f=abs(fract(q)-.5); float joint=smoothstep(.5,.462,max(f.x,f.y)); return (low(p)-.5)*.12+joint*.035+(hash21(id)-.5)*.02*joint+fbm2(p*5.)*.012; }`;
export const FLOOR_AREA = new THREE.Vector4(-12, -8, 24, 18);
/** Slope (xy), puddle height (z) and stone tone (w) for the floor. */
export function floorRelief(r: THREE.WebGLRenderer) {
  const t = target(2048, 1536, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping, anisotropy: 4 });
  const p = new Pass(`${NOISE}${FIELD} uniform vec4 uA; void main(){ vec2 P=uA.xy+vUv*uA.zw; float e=.014,h=height(P); vec2 g=vec2(h-height(P+vec2(e,0.)),h-height(P+vec2(0.,e)))/(e*1.35); vec2 q=slab(P); vec2 f=abs(fract(q)-.5); float joint=smoothstep(.492,.455,max(f.x,f.y)); gl_FragColor=vec4(g,low(P),(.62+.5*hash21(floor(q)))*(.72+.5*fbm2(P*3.1))*mix(.42,1.,joint)); }`, { uA: { value: FLOOR_AREA } });
  p.render(r, t); r.setRenderTarget(null); p.dispose(); return t;
}
