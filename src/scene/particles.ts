import * as THREE from "three";
import { NOISE } from "./glsl";
import { petal, rng } from "./geometry";
import { Pass, target } from "./pass";
import type { Shared } from "./materials";

/** Sparks from the fire. Position and velocity live in textures and are integrated entirely on the GPU. */
export class Embers {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>; private pos; private vel; private move: Pass; private push: Pass;
  constructor(size: number, origin: THREE.Vector3) {
    const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter } as const; this.pos = [target(size, size, o), target(size, size, o)]; this.vel = [target(size, size, o), target(size, size, o)];
    const head = `${NOISE} uniform sampler2D uP,uV; uniform float uTime,uDt,uRate,uWind; uniform vec3 uO; bool born(vec4 p){ return p.w<=0.&&hash21(vUv*913.+fract(uTime)*77.)<uRate; }`; const u = () => ({ uP: { value: null }, uV: { value: null }, uTime: { value: 0 }, uDt: { value: 0 }, uRate: { value: 0.02 }, uWind: { value: 0 }, uO: { value: origin } });
    this.push = new Pass(`${head} void main(){ vec4 p=texture2D(uP,vUv),v=texture2D(uV,vUv); if(born(p)){ float a=hash21(vUv*51.+uTime)*6.283; float s=hash21(vUv*17.+uTime); gl_FragColor=vec4(cos(a)*s*.5,1.1+s*1.5,sin(a)*s*.5,.35+hash21(vUv*7.)*.8); return; }
      vec3 q=p.xyz*1.5+vec3(0.,-uTime*.7,vUv.x*3.); vec3 n=vec3(vnoise(q),vnoise(q+31.),vnoise(q+67.))-.5; v.xyz+=uDt*(n*vec3(9.,4.,9.)+vec3(uWind*1.6,.55,0.)); v.xyz*=exp(-uDt*1.1); gl_FragColor=v; }`, u());
    this.move = new Pass(`${head} void main(){ vec4 p=texture2D(uP,vUv),v=texture2D(uV,vUv); if(born(p)){ float a=hash21(vUv*51.+uTime)*6.283; float r=sqrt(hash21(vUv*29.+uTime))*.3; gl_FragColor=vec4(uO+vec3(cos(a)*r,hash21(vUv*3.+uTime)*.5,sin(a)*r),1.); return; } p.xyz+=v.xyz*uDt; p.w=max(0.,p.w-uDt*v.w*.6); gl_FragColor=p; }`, u());
    const g = new THREE.BufferGeometry(); const a = new Float32Array(size * size * 3); for (let i = 0; i < size * size; i++) { a[i * 3] = ((i % size) + 0.5) / size; a[i * 3 + 1] = (Math.floor(i / size) + 0.5) / size; } g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uP: { value: null }, uPx: { value: 600 } },
      vertexShader: "uniform sampler2D uP; uniform float uPx; varying float vL; void main(){ vec4 p=texture2D(uP,position.xy); vL=p.w; vec4 m=viewMatrix*vec4(p.xyz,1.); gl_Position=p.w>0.?projectionMatrix*m:vec4(2.,2.,2.,1.); gl_PointSize=max(1.4,uPx*(.006+.012*fract(position.x*37.))*(.4+.6*p.w)/-m.z); }",
      fragmentShader: "varying float vL; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.1,d); gl_FragColor=vec4(mix(vec3(1.,.13,.02),vec3(1.,.5,.12),vL)*a*4.5*smoothstep(0.,.35,vL),1.); }" })); this.points.frustumCulled = false;
  }
  step(r: THREE.WebGLRenderer, dt: number, time: number, rate: number, wind: number) { for (const [pass, buf] of [[this.push, this.vel], [this.move, this.pos]] as const) { const u = pass.u; u.uP.value = this.pos[0].texture; u.uV.value = this.vel[0].texture; u.uTime.value = time; u.uDt.value = dt; u.uRate.value = rate; u.uWind.value = wind; if (pass === this.push) { pass.render(r, buf[1]); this.next = buf; } else { pass.render(r, buf[1]); buf.reverse(); this.next.reverse(); } } this.points.material.uniforms.uP.value = this.pos[0].texture; }
  private next: THREE.WebGLRenderTarget[] = [];
  dispose() { [...this.pos, ...this.vel].forEach((t) => t.dispose()); this.move.dispose(); this.push.dispose(); this.points.geometry.dispose(); this.points.material.dispose(); }
}

/** Falling petals. Each instance works out its own flight in the vertex shader. */
export function fallingPetals(count: number, shared: Shared, amount: THREE.IUniform<number>) {
  const g = petal(); const q = rng(23); const seed = new Float32Array(count * 4); for (let i = 0; i < count * 4; i++) seed[i] = q(); g.setAttribute("seed", new THREE.InstancedBufferAttribute(seed, 4));
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.62 }); m.onBeforeCompile = (s) => { s.uniforms.uTime = shared.uTime; s.uniforms.uAmount = amount;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 seed; uniform float uTime,uAmount;\nmat3 spin(vec3 a){ vec3 c=cos(a),s=sin(a); return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y); }").replace("#include <beginnormal_vertex>", "vec3 ang=vec3(uTime*(1.+seed.x*1.6)+seed.y*6.,uTime*(.6+seed.z)+seed.x*6.,seed.w*6.+sin(uTime+seed.x*9.)); mat3 S=spin(ang); vec3 objectNormal=S*normal;")
      .replace("#include <begin_vertex>", "float life=fract(uTime*(.055+.05*seed.z)+seed.y); vec3 transformed=S*position*(.045+.04*seed.w)*step(seed.x,uAmount); transformed+=vec3((seed.w-.5)*11.+sin(uTime*(.7+seed.x)+seed.y*20.)*.45,mix(7.,.03,life),(seed.z-.5)*9.+1.6+cos(uTime*(.5+seed.w)+seed.x*20.)*.4);"); };
  const mesh = new THREE.InstancedMesh(g, m, count); const id = new THREE.Matrix4(); const tones = ["#b3123a", "#d2335a", "#8e0f2c", "#f08a1c"].map((c) => new THREE.Color(c)); for (let i = 0; i < count; i++) { mesh.setMatrixAt(i, id); mesh.setColorAt(i, tones[Math.floor(q() * 4)]); } mesh.frustumCulled = false; return mesh;
}
export function rain(count: number, shared: Shared) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(count * 6), s = new Float32Array(count * 6); const q = rng(41); for (let i = 0; i < count; i++) { const a = [q(), q(), q()]; for (let k = 0; k < 2; k++) { p.set([0, k, 0], i * 6 + k * 3); s.set(a, i * 6 + k * 3); } } g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("seed", new THREE.BufferAttribute(s, 3));
  const l = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uTime: shared.uTime, uRain: shared.uRain },
    vertexShader: "attribute vec3 seed; uniform float uTime,uRain; varying float vA; void main(){ float t=fract(seed.y+uTime*(1.25+seed.x*.35)); vec3 p=vec3((seed.x-.5)*17.+t*.35,mix(8.5,0.,t)+position.y*.42,seed.z*15.-6.); p.x-=position.y*.02; vA=uRain*step(fract(seed.z*17.),uRain)*(.35+.65*position.y); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
    fragmentShader: "varying float vA; void main(){ gl_FragColor=vec4(vec3(.5,.62,.85)*vA*.2,1.); }" })); l.frustumCulled = false; return l;
}
/** Little lamp flames: one billboard per diya, lit in a wave from the fire outwards. */
export function flames(at: THREE.Vector3[], centre: THREE.Vector3, time: THREE.IUniform<number>, lit: THREE.IUniform<number>) {
  const g = new THREE.InstancedBufferGeometry(); const b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; g.instanceCount = at.length; const far = Math.max(...at.map((p) => p.distanceTo(centre)));
  g.setAttribute("at", new THREE.InstancedBufferAttribute(new Float32Array(at.flatMap((p) => [p.x, p.y, p.z, (p.distanceTo(centre) / far) * 0.85])), 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, uniforms: { uTime: time, uLit: lit },
    vertexShader: "attribute vec4 at; uniform float uTime,uLit; varying vec2 vQ; varying float vK; void main(){ float s=fract(at.x*7.31+at.z*3.77+at.y); vK=smoothstep(at.w,at.w+.12,uLit)*(.86+.14*sin(uTime*(8.+s*7.)+s*40.)); vQ=uv*2.-1.; vec4 m=viewMatrix*vec4(at.xyz+vec3(0.,.085,0.),1.); vec2 q=position.xy*vec2(.3,.42)*vK; q.x+=(uv.y*uv.y)*.03*sin(uTime*(3.+s*4.)+s*30.); m.xy+=q; gl_Position=projectionMatrix*m; }",
    fragmentShader: "varying vec2 vQ; varying float vK; void main(){ vec2 p=vQ*vec2(1.5,1.); float w=mix(.2,.0,smoothstep(-.45,.62,p.y)); float body=smoothstep(w+.1,w*.35,abs(p.x))*smoothstep(-.52,-.34,p.y)*smoothstep(.62,.1,p.y); float halo=pow(max(0.,1.-length(vQ)),2.6); gl_FragColor=vec4((vec3(1.,.55,.17)*body*5.5+vec3(1.,.36,.09)*halo*.5)*vK,1.); }" })); m.frustumCulled = false; return m;
}
