import * as THREE from "three";
import { NOISE } from "./glsl";
import { Pass, target } from "./pass";

/** Final image: ray-marched light shafts, bloom, tone mapping. The scene arrives as linear HDR with a depth texture. */
export class Post {
  scene!: THREE.WebGLRenderTarget; private vol!: THREE.WebGLRenderTarget; private chain: THREE.WebGLRenderTarget[] = [];
  private march: Pass; private down: Pass; private up: Pass; private final: Pass; readonly moonDepth: THREE.WebGLRenderTarget; private moonCam = new THREE.OrthographicCamera(-8, 8, 8, -8, 1, 34);
  constructor(moon: THREE.Vector3, aim: THREE.Vector3, fire: THREE.Vector3, noise: THREE.IUniform<THREE.Texture | null>) {
    this.moonDepth = new THREE.WebGLRenderTarget(1024, 1024, { depthTexture: new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.moonCam.position.copy(moon); this.moonCam.lookAt(aim); this.moonCam.updateMatrixWorld();
    const lightM = new THREE.Matrix4().multiplyMatrices(this.moonCam.projectionMatrix, this.moonCam.matrixWorldInverse);
    this.march = new Pass(`${NOISE} uniform sampler2D uDepth,uMoon,uNoise; uniform mat4 uInv,uLightM; uniform vec3 uCam,uMoonDir,uFire; uniform float uTime,uGlow,uRain,uSteps;
      void main(){ float z=texture2D(uDepth,vUv).x; vec4 q=uInv*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 end=q.xyz/q.w; vec3 d=end-uCam; float len=min(length(d),17.); d=normalize(d); float full=length(end-uCam);
        float start=3.; float dt=max(0.,len-start)/uSteps; float t=start+dt*ign(gl_FragCoord.xy+5.588*floor(fract(uTime*3.)*8.)); float mu=dot(d,uMoonDir); float phase=.1+.9*pow(max(0.,.5+.5*mu),5.); vec3 sum=vec3(0.);
        for(int i=0;i<32;i++){ if(float(i)>=uSteps) break; vec3 p=uCam+d*t; vec4 l=uLightM*vec4(p,1.); vec3 s=l.xyz*.5+.5; float lit=1.; if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.) lit=step(s.z-.0015,texture2D(uMoon,s.xy).x);
          float smoke=.25+1.3*texture2D(uNoise,vec2(p.x*.09+p.z*.05+uTime*.006,p.y*.08+p.z*.07-uTime*.013)).z; float near=exp(-(p.x*p.x*.09+(p.z-1.5)*(p.z-1.5)*.07)); float thick=smoke*exp(-max(p.y,0.)*.1)*(1.+uRain*.4); vec3 f=p-uFire; sum+=(vec3(.36,.52,1.)*lit*phase*(.009+.085*near)+vec3(1.,.42,.12)*uGlow*.026/(.3+dot(f,f)))*thick*dt; t+=dt; }
        gl_FragColor=vec4(sum,min(full,60.)); }`, { uDepth: { value: null }, uNoise: noise, uMoon: { value: this.moonDepth.depthTexture }, uInv: { value: new THREE.Matrix4() }, uLightM: { value: lightM }, uCam: { value: new THREE.Vector3() }, uMoonDir: { value: moon.clone().sub(aim).normalize() }, uFire: { value: fire }, uTime: { value: 0 }, uGlow: { value: 1 }, uRain: { value: 0 }, uSteps: { value: 24 } });
    this.down = new Pass("uniform sampler2D uS; uniform vec2 uPx; uniform float uFirst; void main(){ vec4 c=vec4(0.); for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec3 s=min(texture2D(uS,vUv+(vec2(x,y)*2.-1.)*uPx).rgb,vec3(24.)); float w=mix(1.,1./(1.+max(s.r,max(s.g,s.b))),uFirst); c+=vec4(s*w,w); } vec3 o=c.rgb/c.a; if(uFirst>.5){ float l=max(o.r,max(o.g,o.b)); o*=smoothstep(.55,1.6,l); } gl_FragColor=vec4(o,1.); }", { uS: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    this.up = new Pass("uniform sampler2D uS; uniform vec2 uPx; void main(){ vec3 c=texture2D(uS,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.); c+=texture2D(uS,vUv+o*uPx).rgb+2.*texture2D(uS,vUv+(i<2?vec2(o.y,0.):vec2(0.,o.y))*uPx).rgb; } gl_FragColor=vec4(c/16.,1.); }", { uS: { value: null }, uPx: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.final = new Pass(`${NOISE} uniform sampler2D uS,uV,uB,uDepth; uniform vec2 uVPx; uniform float uTime,uAspect,uFade; uniform mat4 uInv; uniform vec3 uCam;
      vec3 aces(vec3 x){ const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(b*x,0.,1.); }
      void main(){ vec3 c=texture2D(uS,vUv).rgb; vec4 q=uInv*vec4(vUv*2.-1.,texture2D(uDepth,vUv).x*2.-1.,1.); float dist=min(length(q.xyz/q.w-uCam),60.); vec4 v=vec4(0.);
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec4 s=texture2D(uV,vUv+vec2(x,y)*uVPx); float w=1./(.05+abs(s.a-dist)); v+=vec4(s.rgb*w,w); } c+=v.rgb/v.a; c+=texture2D(uB,vUv).rgb*.16; vec2 p=(vUv-.5)*vec2(min(uAspect,1.5),1.); c*=1.-.55*smoothstep(.35,1.05,length(p));
        c=aces(c*1.5); c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(hash21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.014; gl_FragColor=vec4(c*uFade,1.); }`, { uS: { value: null }, uV: { value: null }, uB: { value: null }, uDepth: { value: null }, uVPx: { value: new THREE.Vector2() }, uTime: { value: 0 }, uAspect: { value: 1 }, uFade: { value: 1 }, uInv: this.march.u.uInv, uCam: this.march.u.uCam });
  }
  resize(w: number, h: number, samples: number, steps: number) {
    this.free(); const depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.scene = target(w, h, { depthBuffer: true, samples, depthTexture });
    this.vol = target(Math.ceil(w / 2), Math.ceil(h / 2)); for (let i = 1; i <= 6; i++) { const a = Math.max(2, w >> i), b = Math.max(2, h >> i); this.chain.push(target(a, b)); }
    this.march.u.uSteps.value = steps; this.march.u.uDepth.value = this.final.u.uDepth.value = depthTexture; this.final.u.uAspect.value = w / h;
  }
  /** The moon's own depth map. The courtyard does not move, so it is drawn once. */
  bakeMoon(r: THREE.WebGLRenderer, scene: THREE.Scene, hidden: THREE.Object3D[]) { const was = hidden.map((o) => o.visible); hidden.forEach((o) => (o.visible = false)); const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); scene.overrideMaterial = m; const bg = scene.background; scene.background = null; r.setRenderTarget(this.moonDepth); r.clear(); r.render(scene, this.moonCam); scene.overrideMaterial = null; scene.background = bg; hidden.forEach((o, i) => (o.visible = was[i])); m.dispose(); }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, time: number, glow: number, rain: number, fade: number) {
    const m = this.march.u; m.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); m.uCam.value.setFromMatrixPosition(cam.matrixWorld); m.uTime.value = this.final.u.uTime.value = time; m.uGlow.value = glow; m.uRain.value = rain; this.march.render(r, this.vol);
    let from = this.scene; this.chain.forEach((c, i) => { this.down.u.uS.value = from.texture; this.down.u.uPx.value.set(0.5 / from.width, 0.5 / from.height); this.down.u.uFirst.value = i ? 0 : 1; this.down.render(r, c); from = c; });
    const auto = r.autoClear; r.autoClear = false; for (let i = this.chain.length - 1; i > 0; i--) { const s = this.chain[i]; this.up.u.uS.value = s.texture; this.up.u.uPx.value.set(1 / s.width, 1 / s.height); this.up.render(r, this.chain[i - 1]); } r.autoClear = auto;
    const f = this.final.u; f.uS.value = this.scene.texture; f.uV.value = this.vol.texture; f.uB.value = this.chain[0].texture; f.uVPx.value.set(1 / this.vol.width, 1 / this.vol.height); f.uFade.value = fade; this.final.render(r, null);
  }
  private free() { this.scene?.depthTexture?.dispose(); this.scene?.dispose(); this.vol?.dispose(); this.chain.forEach((c) => c.dispose()); this.chain = []; }
  dispose() { this.free(); this.moonDepth.dispose(); [this.march, this.down, this.up, this.final].forEach((p) => p.dispose()); }
}
