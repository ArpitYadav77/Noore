import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { floorRelief, noiseTexture } from "./bake";
import { Fire } from "./fire";
import * as geo from "./geometry";
import { NOISE } from "./glsl";
import { floor, gold, stone, type Shared } from "./materials";
import { Embers, fallingPetals, flames, rain } from "./particles";
import { Post } from "./post";

export interface CourtyardOptions { font: string; reduced?: boolean; onReady?: () => void; onLost?: () => void }
const LEVELS = [{ scale: 0.55, samples: 0, march: 12, fire: 14, reflect: 256 }, { scale: 0.72, samples: 0, march: 16, fire: 18, reflect: 384 }, { scale: 1, samples: 2, march: 22, fire: 24, reflect: 512 }, { scale: 1.5, samples: 4, march: 28, fire: 30, reflect: 768 }];
const BASE = 0.36, FIRE = new THREE.Vector3(0, BASE + 0.36, 0.55), MOON = new THREE.Vector3(-5.5, 12.5, -10.5), AIM = new THREE.Vector3(0.4, 1, 0.6);
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

/** A wedding courtyard at night, modelled and lit entirely in code. */
export class Courtyard {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(34, 1, 0.5, 90); private mirror = new THREE.PerspectiveCamera();
  private shared: Shared = { uTime: { value: 0 }, uWet: { value: 0.16 }, uRain: { value: 0 }, uNoise: { value: noiseTexture() } }; private relief!: THREE.WebGLRenderTarget; private lit = { value: 0 }; private fall = { value: 0.12 }; private refl = { tex: { value: null as THREE.Texture | null }, matrix: { value: new THREE.Matrix4() }, on: { value: 1 } };
  private fire = new Fire(); private embers = new Embers(40, FIRE); private post = new Post(MOON, AIM, FIRE, this.shared.uNoise); private reflect!: THREE.WebGLRenderTarget; private floor!: THREE.Mesh; private rainLines!: THREE.LineSegments; private fx: THREE.Object3D[] = []; private fireLight!: THREE.PointLight; private lamps: THREE.PointLight[] = []; private namePlate!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>; private petals!: THREE.InstancedMesh;
  private raf = 0; private last = 0; private time = 3; private level = 1; private slow = 0; private quick = 0; private ups = 1; private frame = 0; private w = 1; private h = 1; private ready = false; private want = false; private gone = false;
  private goal = { x: 0, y: 0, yaw: 0, scroll: 0, rain: 0, lit: 0, fuel: 1, near: 0 }; private now = { x: 0, y: 0, yaw: 0, scroll: 0, fuel: 1 }; private wind = 0; private shower = 0; private nameJob = "";
  constructor(private canvas: HTMLCanvasElement, private o: CourtyardOptions) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: "high-performance" }); this.r.toneMapping = THREE.NoToneMapping; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false;
    const gl = this.r.getContext(); const info = gl.getExtension("WEBGL_debug_renderer_info"); const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ""; if (/swiftshader|llvmpipe|basic render/i.test(name)) { this.r.dispose(); throw new Error("No graphics hardware"); }
    const touch = matchMedia("(pointer: coarse)").matches; this.level = touch || /intel|mali|adreno [1-5]/i.test(name) ? 1 : 2; canvas.addEventListener("webglcontextlost", this.lost);
    this.build(); this.resize(); void this.warm();
  }
  private lost = (e: Event) => { e.preventDefault(); this.stop(); this.o.onLost?.(); };
  private add<T extends THREE.Object3D>(o: T, cast = true, receive = true) { o.traverse((c) => { c.castShadow = cast; c.receiveShadow = receive; }); this.scene.add(o); return o; }
  private many(g: THREE.BufferGeometry, m: THREE.Material, at: THREE.Matrix4[], colors?: THREE.Color[], cast = true) { const i = new THREE.InstancedMesh(g, m, at.length); at.forEach((x, k) => { i.setMatrixAt(k, x); if (colors) i.setColorAt(k, colors[k]); }); i.computeBoundingSphere(); return this.add(i, cast); }
  private build() {
    const { scene } = this; const M = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
    scene.fog = new THREE.FogExp2("#160a18", 0.032);
    // Sky, and image based lighting captured from it.
    const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { uTime: this.shared.uTime, uRain: this.shared.uRain }, vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `varying vec3 vP; uniform float uTime,uRain; ${NOISE} void main(){ vec3 d=normalize(vP); float h=clamp(d.y,0.,1.); vec3 c=mix(vec3(.105,.032,.052),vec3(.02,.018,.06),smoothstep(0.,.45,h)); c+=vec3(.07,.025,.02)*exp(-h*9.);
        vec3 moon=normalize(vec3(-.36,.4,-.85)); float a=dot(d,moon); float disc=smoothstep(.99952,.99964,a); c+=vec3(.95,.92,.8)*disc*(1.6-.5*fbm2(d.xy*60.))+vec3(.16,.19,.36)*pow(max(a,0.),160.)*1.1+vec3(.03,.038,.085)*pow(max(a,0.),9.);
        vec2 g=d.xz/(abs(d.y)+.35)*42.; vec2 id=floor(g); float s=hash21(id); vec2 o=vec2(hash21(id+7.),hash21(id+13.))*.6+.2; c+=vec3(.8,.85,1.)*step(.93,s)*smoothstep(.09,0.,length(fract(g)-o))*(.5+.5*sin(uTime*(1.+s*3.)+s*90.))*h*1.6*(1.-uRain);
        float cl=smoothstep(.42,.85,fbm2(d.xz/(d.y+.3)*2.2+uTime*.012)); c=mix(c,vec3(.055,.045,.09)*(1.+3.*pow(max(a,0.),6.)),cl*(.45+.5*uRain)); gl_FragColor=vec4(c,1.); }` })); sky.renderOrder = -1; this.scene.add(sky); this.fx.push(sky);
    const env = new THREE.Scene(); env.add(sky.clone()); const glow = (c: string, k: number, x: number, y: number, z: number, s: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); env.add(m); }; glow("#ff9a45", 14, 0, 1, 7, 1.1); glow("#ff8a3a", 9, 8, 3, 5, 1); glow("#ff8a3a", 9, -8, 3, 5, 1); glow("#8fb0ff", 7, -5, 9, -6, 1.6); glow("#ffb070", 5, 3, 7, 6, 1.2); const under = new THREE.Mesh(new THREE.CircleGeometry(40, 24).rotateX(-Math.PI / 2).translate(0, -3, 0), new THREE.MeshBasicMaterial({ color: "#2a1210" })); env.add(under);
    const pm = new THREE.PMREMGenerator(this.r); scene.environment = pm.fromScene(env, 0.02, 0.1, 100).texture; scene.environmentIntensity = 0.62; pm.dispose();
    // Materials
    const rose = stone("#a4574c", this.shared), marble = stone("#d9c3ae", this.shared, { roughness: 0.42 }), dark = stone("#6d3a3c", this.shared), leafGold = gold(), clay = new THREE.MeshStandardMaterial({ color: "#a4552c", roughness: 0.7 });
    // Floor
    this.relief = floorRelief(this.r); this.floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 26, 130, 100).rotateX(-Math.PI / 2).translate(0, 0, 6), floor(this.shared, this.relief.texture, this.refl)); this.floor.receiveShadow = true; scene.add(this.floor);
    // Plinth and mandap
    const box = (w: number, h: number, d: number, y: number) => new THREE.BoxGeometry(w, h, d, 1, 1, 1).translate(0, y + h / 2, 0); this.add(new THREE.Mesh(mergeGeometries([box(7.1, 0.12, 5.6, 0), box(6.7, 0.12, 5.2, 0.12), box(6.3, 0.12, 4.8, 0.24)])!, marble));
    const front = 1.65, half = 1.95, spring = 2.25, apex = 3.85, top = 4.35; const wall = geo.facade(5.5, top, half, spring, apex, 0.34); const arches = [M(0, BASE, front), M(0, BASE, -front)]; this.many(wall, rose, arches);
    const trims = [geo.archTrim(half + 0.02, spring, apex + 0.02, 0.22, 0.045), geo.archTrim(half + 0.26, spring + 0.04, apex + 0.24, 0.215, 0.02), new THREE.BoxGeometry(5.72, 0.1, 0.52).translate(0, top + 0.03, 0), new THREE.BoxGeometry(5.6, 0.035, 0.42).translate(0, top - 0.24, 0)]; const trim = mergeGeometries(trims.map((g) => { const n = g.index ? g.toNonIndexed() : g; return n; }))!; this.many(trim, leafGold, [M(0, BASE, front), M(0, BASE, -front, Math.PI)]);
    const columns: [number, number][] = [[-2.36, front + 0.3], [2.36, front + 0.3], [-2.36, -front - 0.3], [2.36, -front - 0.3]]; this.many(geo.pillar(top - 0.3), marble, columns.map(([x, z]) => M(x, BASE, z)));
    this.many(new THREE.BoxGeometry(0.34, 0.5, 3.2), rose, [M(-2.58, BASE + top - 0.25, 0), M(2.58, BASE + top - 0.25, 0)]);
    const ribs = 12, crown = BASE + top + 0.06; this.many(geo.rib(2.15, 1.75), leafGold, Array.from({ length: ribs }, (_, i) => M(0, crown, 0, (i / ribs) * Math.PI * 2))); this.add(new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.07, 8, 60).rotateX(Math.PI / 2).translate(0, crown, 0), leafGold)); this.add(new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.03, 6, 48).rotateX(Math.PI / 2).translate(0, crown + 1.23, 0), leafGold));
    this.add(new THREE.Mesh(geo.onionDome(0.3, 10).translate(0, crown + 1.72, 0), leafGold)); this.many(geo.onionDome(0.3, 10), leafGold, columns.map(([x, z]) => M(x, crown + 0.03, z - Math.sign(z) * 0.3)));
    const rosettes: THREE.Matrix4[] = []; for (const s of [-1, 1]) rosettes.push(M(s * 1.55, BASE + 3.42, front + 0.23, 0, 0.23), M(s * 2.36, BASE + top - 0.12, front + 0.24, 0, 0.1)); for (let i = 0; i < 19; i++) rosettes.push(M((i - 9) * 0.235, BASE + top - 0.12, front + 0.22, 0, 0.075)); this.many(geo.rosette(), leafGold, rosettes);
    // Fire pit
    this.add(new THREE.Mesh(geo.kund().translate(FIRE.x, BASE, FIRE.z), rose)); const q = geo.rng(9); this.many(new THREE.CylinderGeometry(0.035, 0.045, 0.66, 7).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#20110c", roughness: 0.95, emissive: "#ff3a08", emissiveIntensity: 0.35 }), Array.from({ length: 11 }, (_, i) => M(FIRE.x + (q() - 0.5) * 0.25, FIRE.y - 0.06 + (i % 3) * 0.05, FIRE.z + (q() - 0.5) * 0.25, q() * 3.1)));
    this.fire.mesh.position.set(FIRE.x, FIRE.y - 0.02, FIRE.z); this.fire.mesh.scale.set(1.35, 1.55, 1.35); this.fire.mesh.renderOrder = 5; scene.add(this.fire.mesh); this.embers.points.renderOrder = 6; scene.add(this.embers.points);
    // Palace behind
    const bays = 9, bw = 4.1; const bay = geo.facade(bw, 5.1, 1.2, 2.2, 3.55, 0.7); this.many(bay, dark, Array.from({ length: bays }, (_, i) => M((i - 4) * bw, 0, -8.6))); this.many(geo.merlon(), dark, Array.from({ length: 80 }, (_, i) => M((i - 39.5) * 0.46, 5.1, -8.5, 0, 1.25)));
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(bays * bw, 4.2).translate(0, 2.1, -9.5), new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uLit: this.lit, uTime: this.shared.uTime }, vertexShader: "varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `varying vec2 vP; uniform float uLit,uTime; ${NOISE} void main(){ float b=vP.x/4.1+4.5; float id=floor(b); vec2 p=vec2((fract(b)-.5)*4.1,vP.y-1.5); float f=.88+.12*vnoise(vec3(id*9.,uTime*3.,0.)); gl_FragColor=vec4(vec3(1.,.42,.13)*(.1+.34*uLit)*f*mix(1.,.12,step(abs(b-4.5),.5))*exp(-dot(p,p)*.42)+vec3(.02,.008,.012),1.); }` })); scene.add(inner); this.fx.push(inner);
    const course = mergeGeometries([new THREE.BoxGeometry(37, 0.14, 0.3).translate(0, 4.98, -8.2), new THREE.BoxGeometry(37, 0.09, 0.2).translate(0, 3.98, -8.2)])!; this.add(new THREE.Mesh(course, rose)); const slot: THREE.Matrix4[] = []; for (let i = 0; i < 36; i++) if (Math.abs(i - 17.5) > 2) slot.push(M((i - 17.5) * 1.025, 4.1, -8.17)); const niche = new THREE.ShapeGeometry(new THREE.Shape(geo.archPath(new THREE.Path(), 0.24, 0, 0.36, 0.7).getPoints(5))); const lampGlass = new THREE.InstancedMesh(niche, new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff8a30").multiplyScalar(0.42) }), slot.length); slot.forEach((m, i) => lampGlass.setMatrixAt(i, m)); this.scene.add(lampGlass); this.many(geo.onionDome(1.25, 18), dark, [M(-8.2, 5.1, -8.9), M(8.2, 5.1, -8.9)]); this.many(geo.onionDome(0.8, 16), dark, [M(-12.3, 5.1, -8.9), M(12.3, 5.1, -8.9)]);
    // Flowers: every bloom is an instance of one marigold
    const flowers = geo.garlands(2.3, BASE + 4.02, front + 0.2, columns, top - 0.3); const tones = [new THREE.Color("#ff8a12"), new THREE.Color("#ffc832")]; this.many(geo.marigold(), new THREE.MeshStandardMaterial({ roughness: 0.75, emissive: "#5a2600", emissiveIntensity: 0.55 }), flowers.map((f) => M(f.p.x, f.p.z > 0 && f.p.y < BASE + 0.3 ? BASE + 0.3 : f.p.y + (f.p.x ** 2 < 5.4 && f.p.z < front + 0.35 ? 0 : 0), f.p.z, q() * 6, f.s)), flowers.map((f) => tones[f.tone].clone().multiplyScalar(0.85 + q() * 0.3)));
    const rest: THREE.Matrix4[] = [], restC: THREE.Color[] = []; for (let i = 0; i < 420; i++) { const a = q() * 6.28, d = 1.2 + Math.pow(q(), 0.7) * 5.2; const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8 + 2.4; const on = Math.abs(x) < 3.1 && z < 2.3; if (Math.hypot(x, z - FIRE.z) < 0.95) continue; rest.push(new THREE.Matrix4().compose(new THREE.Vector3(x, on ? BASE + 0.012 : z < 2.8 && Math.abs(x) < 3.6 ? 0.14 : 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.57 + (q() - 0.5) * 0.7, (q() - 0.5) * 0.7, q() * 6.3)), new THREE.Vector3().setScalar(0.055 + q() * 0.05))); restC.push(new THREE.Color(["#a30f33", "#c62a50", "#ee7f16"][Math.floor(q() * 3)])); } this.many(geo.petal(), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.55 }), rest, restC, false);
    // Diyas
    const lampsAt: THREE.Vector3[] = []; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) lampsAt.push(new THREE.Vector3(s * (1.25 + i * 0.05), 0.02, 3.5 + i * 0.58)); for (let i = 0; i < 7; i++) lampsAt.push(new THREE.Vector3(s * (0.62 + i * 0.42), BASE, 2.28)); for (let i = 0; i < 6; i++) lampsAt.push(new THREE.Vector3(s * 3.32, 0.24, 1.9 - i * 0.8)); for (let i = 0; i < 6; i++) lampsAt.push(new THREE.Vector3(s * (4.4 + i * 0.62), 0.02, 1.6 - Math.sin(i * 1.1) * 0.9 - i * 0.4)); for (let i = 0; i < 12; i++) lampsAt.push(new THREE.Vector3(s * (0.55 + i * 1.12), 5.12, -8.12)); }
    this.many(geo.diya(), clay, lampsAt.map((p) => M(p.x, p.y, p.z, 0, 1.25))); const fl = flames(lampsAt.map((p) => p.clone().add(new THREE.Vector3(0, 0.09, 0))), FIRE, this.shared.uTime, this.lit); fl.renderOrder = 4; scene.add(fl);
    // Names in gold
    this.namePlate = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.55).translate(0, BASE + 2.52, -0.35), gold({ transparent: true, roughness: 0.3, emissive: "#ffb347", emissiveIntensity: 0.6, depthWrite: false, opacity: 0, fog: false })); this.namePlate.renderOrder = 3; scene.add(this.namePlate);
    // Weather
    this.petals = fallingPetals(360, this.shared, this.fall); scene.add(this.petals); this.rainLines = rain(1500, this.shared); this.rainLines.renderOrder = 7; scene.add(this.rainLines);
    // Lights
    const moon = new THREE.DirectionalLight("#9db8ff", 2); moon.position.copy(MOON); moon.target.position.copy(AIM); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03; scene.add(moon, moon.target);
    this.fireLight = new THREE.PointLight("#ff9350", 22, 16, 1.9); this.fireLight.position.set(FIRE.x, FIRE.y + 0.85, FIRE.z); this.fireLight.castShadow = true; this.fireLight.shadow.mapSize.set(512, 512); this.fireLight.shadow.camera.near = 0.35; this.fireLight.shadow.bias = -0.002; this.fireLight.shadow.normalBias = 0.05; scene.add(this.fireLight);
    for (const [x, y, z] of [[0, 1.5, 5.6]]) { const l = new THREE.PointLight("#ffb06a", 0, 15, 1.6); l.position.set(x, y, z); scene.add(l); this.lamps.push(l); }
    this.fx.push(this.floor, this.fire.mesh, this.embers.points, fl, this.namePlate, this.petals, this.rainLines);
  }
  private async warm() {
    this.r.shadowMap.needsUpdate = true; this.updateCamera(0); await this.r.compileAsync(this.scene, this.cam, this.scene).catch(() => {}); if (this.gone) return;
    this.post.bakeMoon(this.r, this.scene, this.fx); for (let i = 0; i < 70; i++) this.fire.step(this.r, 1 / 60, (this.time += 1 / 60), 1, 0); this.lit.value = this.goal.lit = this.goal.lit || 0.35; this.ready = true; this.draw(1 / 60); this.o.onReady?.(); if (this.want) this.start();
  }
  /** `x` and `y` run from -1 to 1 across the canvas. */
  pointer(x: number, y: number) { this.wind += THREE.MathUtils.clamp((x - this.goal.x) * 2.2, -0.8, 0.8); this.goal.x = x; this.goal.y = y; const p = FIRE.clone().setY(FIRE.y + 0.5).project(this.cam); this.goal.near = Math.max(0, 1 - Math.hypot((x - p.x) * this.cam.aspect, -y - p.y) / 0.45); }
  drag(dx: number) { this.goal.yaw = THREE.MathUtils.clamp(this.goal.yaw - dx, -0.62, 0.62); }
  scroll(v: number) { this.goal.scroll = THREE.MathUtils.clamp(v, 0, 1); }
  setRain(on: boolean) { this.goal.rain = on ? 1 : 0; if (this.o.reduced) { this.shared.uRain.value = this.goal.rain; this.shared.uWet.value = on ? 1 : 0.16; } this.still(); }
  setLamps(on: boolean) { this.goal.lit = on ? 1.05 : 0; if (this.o.reduced) this.lit.value = this.goal.lit; this.still(); }
  throwPetals() { this.shower = 1; if (this.o.reduced) { this.fall.value = 1; this.still(); } }
  stoke() { if (this.o.reduced) { this.now.fuel = this.goal.fuel = 1.55; for (let i = 0; i < 40; i++) this.fire.step(this.r, 1 / 60, (this.time += 1 / 60), 1.55, 0); this.still(); this.goal.fuel = 1; return; } this.goal.fuel = 1.55; setTimeout(() => (this.goal.fuel = 1), 1600); }
  private still() { if (this.ready && this.o.reduced) this.draw(1 / 60); }
  setNames(a: string, b: string) {
    const key = `${a}|${b}`; if (key === this.nameJob) return; this.nameJob = key; const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d")!; const line = (t: string, y: number, max: number, size: number) => { x.font = `400 ${size}px ${this.o.font}`; const w = x.measureText(t).width; if (w > max) x.font = `400 ${(size * max) / w}px ${this.o.font}`; x.fillText(t, 512, y); }; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    if (a && b) { line(a, 122, 700, 168); line("&", 258, 200, 92); line(b, 392, 960, 168); } else line(a || b, 270, 900, 190);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const bump = t; const m = this.namePlate.material; const fresh = !m.alphaMap; m.alphaMap?.dispose(); // The same drawing is the mask and the relief.
    m.alphaMap = t; m.bumpMap = bump; m.bumpScale = 5; if (fresh) m.needsUpdate = true; m.opacity = this.o.reduced ? 1 : 0.15; this.still();
  }
  resize() {
    const b = this.canvas.parentElement!.getBoundingClientRect(); const L = LEVELS[this.level]; this.w = Math.max(2, b.width); this.h = Math.max(2, b.height); const dpr = Math.min(devicePixelRatio || 1, 2); let s = Math.min(dpr, 1.5) * Math.min(1, L.scale); if (L.scale > 1) s = Math.min(dpr, L.scale); const cap = Math.sqrt((L.scale > 1 ? 3.4e6 : 2.1e6) / (this.w * this.h)); s = Math.min(s, cap); const W = Math.round(this.w * s), H = Math.round(this.h * s);
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.post.resize(W, H, L.samples, L.march); this.fire.mesh.material.uniforms.uSteps.value = L.fire; this.embers.points.material.uniforms.uPx.value = H * 1.6; this.reflect?.dispose(); this.reflect = new THREE.WebGLRenderTarget(L.reflect, Math.max(64, Math.round((L.reflect * H) / W)), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.refl.tex.value = this.reflect.texture;
    this.cam.aspect = this.w / this.h; this.canvas.dataset.level = String(this.level); this.updateCamera(0); if (this.ready && !this.raf) this.draw(1 / 60);
  }
  private updateCamera(dt: number) {
    const g = this.goal, n = this.now; for (const k of ["x", "y", "yaw", "scroll"] as const) n[k] = dt ? damp(n[k], g[k], k === "yaw" ? 5 : 2.6, dt) : g[k]; const tall = this.cam.aspect < 0.95; const yaw = n.yaw + n.x * 0.075; const dist = (tall ? 22 : 14.2 + Math.max(0, 1.62 - this.cam.aspect) * 11) - n.scroll * 5; const at = new THREE.Vector3(0, tall ? 2.7 : 2.85, 0);
    this.cam.fov = tall ? 40 : 34; this.cam.position.set(Math.sin(yaw) * dist, 1.72 - n.y * 0.28 + n.scroll * 0.5, Math.cos(yaw) * dist); this.cam.lookAt(at); const sx = tall ? 0 : Math.min(0.2, Math.max(0, (this.cam.aspect - 0.95) * 0.42)), sy = tall ? 0.235 : 0; this.cam.setViewOffset(this.w, this.h, -sx * this.w, sy * this.h, this.w, this.h); this.cam.updateMatrixWorld();
  }
  private drawMirror() {
    const c = this.cam, m = this.mirror; const dir = new THREE.Vector3(0, 0, -1).transformDirection(c.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(c.matrixWorld); m.position.set(c.position.x, -c.position.y, c.position.z); m.up.set(up.x, -up.y, up.z); m.lookAt(c.position.x + dir.x, -(c.position.y + dir.y), c.position.z + dir.z); m.updateMatrixWorld(); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    this.refl.matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse); this.floor.visible = this.rainLines.visible = false; this.r.setRenderTarget(this.reflect); this.r.render(this.scene, m); this.floor.visible = this.rainLines.visible = true;
  }
  private draw(dt: number) {
    const s = this.shared, g = this.goal, n = this.now; this.time += dt; s.uTime.value = this.time; this.wind *= Math.exp(-dt * 2.2); this.wind = THREE.MathUtils.clamp(this.wind, -2.2, 2.2);
    s.uRain.value = damp(s.uRain.value, g.rain, 1.6, dt); s.uWet.value = damp(s.uWet.value, g.rain ? 1 : 0.16, g.rain ? 0.42 : 0.22, dt); this.lit.value += THREE.MathUtils.clamp(g.lit - this.lit.value, -dt * 0.9, dt * 0.55); this.shower = Math.max(0, this.shower - dt * 0.12); this.fall.value = damp(this.fall.value, this.shower > 0.25 ? 1 : 0.12, this.shower > 0.25 ? 2.4 : 0.5, dt);
    n.fuel = damp(n.fuel, g.fuel + g.near * 0.35 - g.rain * 0.04, 2.5, dt); const m = this.namePlate.material; m.opacity = damp(m.opacity, 1, 3.2, dt); this.rainLines.visible = s.uRain.value > 0.01; this.updateCamera(dt);
    const step = Math.min(dt, 1 / 40); this.fire.step(this.r, step, this.time, n.fuel, this.wind); this.embers.step(this.r, step, this.time, 0.003 + Math.max(0, n.fuel - 0.8) * 0.012, this.wind);
    const flick = 0.86 + 0.1 * Math.sin(this.time * 11.3) * Math.sin(this.time * 4.7) + 0.07 * Math.sin(this.time * 23.1); this.fireLight.intensity = 25 * flick * n.fuel; const L = THREE.MathUtils.clamp(this.lit.value, 0, 1); this.lamps.forEach((l, i) => (l.intensity = L * (17 + 0.5 * Math.sin(this.time * (7 + i * 3)))));
    if (this.level > 1 || this.frame % 2 === 0) this.drawMirror(); const rainOn = s.uRain.value > 0.01; this.rainLines.visible = rainOn; this.r.setRenderTarget(this.post.scene); this.r.render(this.scene, this.cam); this.post.render(this.r, this.cam, this.time, n.fuel * flick, s.uRain.value, 1); this.frame++;
  }
  start() { this.want = true; if (!this.ready || this.raf || this.o.reduced || this.gone) return; this.last = performance.now(); let seen = 0, sum = 0; const loop = (t: number) => { this.raf = requestAnimationFrame(loop); const ms = t - this.last; this.last = t; if (ms <= 0) return; this.draw(Math.min(ms, 50) / 1000); if (ms < 250) { seen++; sum += ms; } if (seen >= 40) { const avg = sum / seen; seen = sum = 0; this.canvas.dataset.ms = avg.toFixed(1); this.adapt(avg); } }; this.raf = requestAnimationFrame(loop); }
  /** Keeps the picture smooth: drops detail on a slow device, and tries one step up on a fast one. */
  private adapt(ms: number) { if (ms > 27) { this.quick = 0; if (++this.slow >= 2) { this.slow = 0; this.ups = 0; if (this.level > 0) { this.level--; this.resize(); } } } else { this.slow = 0; if (ms < 17.5 && this.ups && this.level < 3 && ++this.quick >= 4) { this.quick = 0; this.ups--; this.level++; this.resize(); } } }
  stop() { this.want = false; cancelAnimationFrame(this.raf); this.raf = 0; }
  snapshot(type = "image/webp", q = 0.9) { this.draw(1 / 60); return this.canvas.toDataURL(type, q); }
  dispose() { this.gone = true; this.stop(); this.canvas.removeEventListener("webglcontextlost", this.lost); this.fire.dispose(); this.embers.dispose(); this.post.dispose(); this.reflect.dispose(); this.relief.dispose(); this.shared.uNoise.value?.dispose(); const seen = new Set<{ dispose(): void }>(); this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) seen.add(m.geometry); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => seen.add(x)); if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); if ((o as THREE.Light).isLight) (o as THREE.Light).dispose(); }); this.namePlate.material.alphaMap?.dispose(); this.scene.environment?.dispose(); seen.forEach((x) => x.dispose()); this.r.dispose(); }
}
