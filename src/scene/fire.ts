import * as THREE from "three";
import { NOISE } from "./glsl";
import { Pass, target } from "./pass";

const W = 96, H = 160, JACOBI = 14;
/**
 * A small fluid simulation of the havan fire: hot gas rises, swirls and cools on a 96 x 160 grid
 * (advection, buoyancy, vorticity confinement, pressure projection). The volume shader then marches rays
 * through two crossed copies of that slice, which gives a full 3D flame for the cost of a 2D one.
 */
export class Fire {
  readonly mesh: THREE.Mesh<THREE.BoxGeometry, THREE.ShaderMaterial>;
  private state = [target(W, H), target(W, H)]; private pressure = [target(W, H), target(W, H)]; private div = target(W, H);
  private advect: Pass; private force: Pass; private divergence: Pass; private jacobi: Pass; private project: Pass;
  constructor() {
    const px = { value: new THREE.Vector2(1 / W, 1 / H) };
    const S = "uniform sampler2D uS; uniform vec2 uPx;";
    this.advect = new Pass(`${S} uniform float uDt; void main(){ vec2 v=texture2D(uS,vUv).xy; vec4 q=texture2D(uS,vUv-v*uDt*uPx); q.z*=exp(-uDt*1.05); q.z=max(0.,q.z-uDt*.62); q.w*=exp(-uDt*.9); q.xy*=exp(-uDt*.35);
      float edge=smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x)*smoothstep(1.,.86,vUv.y); q*=vec4(edge); gl_FragColor=q; }`, { uS: { value: null }, uPx: px, uDt: { value: 0 } });
    this.force = new Pass(`${S} ${NOISE} uniform float uDt,uTime,uFuel,uWind; float curl(vec2 p){ return (texture2D(uS,p+vec2(uPx.x,0.)).y-texture2D(uS,p-vec2(uPx.x,0.)).y)-(texture2D(uS,p+vec2(0.,uPx.y)).x-texture2D(uS,p-vec2(0.,uPx.y)).x); }
      void main(){ vec4 q=texture2D(uS,vUv); float c=curl(vUv); vec2 g=vec2(abs(curl(vUv+vec2(uPx.x,0.)))-abs(curl(vUv-vec2(uPx.x,0.))),abs(curl(vUv+vec2(0.,uPx.y)))-abs(curl(vUv-vec2(0.,uPx.y)))); g/=length(g)+1e-3;
      q.xy+=uDt*7.*vec2(g.y,-g.x)*c; q.y+=uDt*q.z*225.; q.x+=uDt*q.z*uWind*60.; q.x+=uDt*q.z*(vnoise(vec3(vUv*vec2(6.,9.)-vec2(0.,uTime*1.7),uTime*.8))-.5)*320.;
      float n=vnoise(vec3(vUv.x*13.,uTime*3.4,uTime*1.3)); float bed=smoothstep(.27*(.8+.2*uFuel),.05,abs(vUv.x-.5))*smoothstep(.085,.02,vUv.y); float s=bed*(.25+1.15*n)*uFuel; q.z=min(2.2,max(q.z,s*1.35)); q.w=max(q.w,s); q.y+=bed*uDt*150.*uFuel; gl_FragColor=q; }`, { uS: { value: null }, uPx: px, uDt: { value: 0 }, uTime: { value: 0 }, uFuel: { value: 1 }, uWind: { value: 0 } });
    this.divergence = new Pass(`${S} void main(){ float d=.5*(texture2D(uS,vUv+vec2(uPx.x,0.)).x-texture2D(uS,vUv-vec2(uPx.x,0.)).x+texture2D(uS,vUv+vec2(0.,uPx.y)).y-texture2D(uS,vUv-vec2(0.,uPx.y)).y); gl_FragColor=vec4(d,0.,0.,1.); }`, { uS: { value: null }, uPx: px });
    this.jacobi = new Pass(`${S} uniform sampler2D uD; void main(){ float p=texture2D(uS,vUv+vec2(uPx.x,0.)).x+texture2D(uS,vUv-vec2(uPx.x,0.)).x+texture2D(uS,vUv+vec2(0.,uPx.y)).x+texture2D(uS,vUv-vec2(0.,uPx.y)).x; gl_FragColor=vec4((p-texture2D(uD,vUv).x)*.25,0.,0.,1.); }`, { uS: { value: null }, uD: { value: null }, uPx: px });
    this.project = new Pass(`${S} uniform sampler2D uP; void main(){ vec4 q=texture2D(uS,vUv); q.xy-=.5*vec2(texture2D(uP,vUv+vec2(uPx.x,0.)).x-texture2D(uP,vUv-vec2(uPx.x,0.)).x,texture2D(uP,vUv+vec2(0.,uPx.y)).x-texture2D(uP,vUv-vec2(0.,uPx.y)).x); q.xy=clamp(q.xy,-420.,420.); gl_FragColor=q; }`, { uS: { value: null }, uP: { value: null }, uPx: px });

    this.mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false,
      uniforms: { uS: { value: null }, uTime: { value: 0 }, uSteps: { value: 26 }, uGain: { value: 0.34 } },
      vertexShader: "varying vec3 vO,vD; void main(){ vec3 cam=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; vO=cam; vD=position-cam; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `precision highp float; varying vec3 vO,vD; uniform sampler2D uS; uniform float uTime,uGain; uniform int uSteps; ${NOISE}
      float heat(vec3 p){ vec2 a=texture2D(uS,vec2(p.x+.5,p.y)).zw; vec2 b=texture2D(uS,vec2(.5-p.z,p.y)).zw; float t=sqrt(max(a.x*b.x,0.)); float n=vnoise(vec3(p.x*9.,p.y*7.-uTime*2.6,p.z*9.)); return max(0.,t-(.06+.62*n)*smoothstep(.02,.7,p.y)); }
      void main(){ vec3 d=normalize(vD); vec3 inv=1./d; vec3 a=(vec3(-.5,0.,-.5)-vO)*inv,b=(vec3(.5,1.,.5)-vO)*inv; vec3 lo=min(a,b),hi=max(a,b); float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(hi.x,min(hi.y,hi.z)); if(t1<=t0) discard;
        float n=float(uSteps),dt=(t1-t0)/n,t=t0+dt*ign(gl_FragCoord.xy+fract(uTime*7.)*61.); vec3 sum=vec3(0.); float tr=1.;
        for(int i=0;i<40;i++){ if(i>=uSteps) break; vec3 p=vO+d*t; float h=heat(p); if(h>.004){ float hot=smoothstep(.05,1.9,h); vec3 c=mix(vec3(.95,.09,.012),vec3(1.,.36,.05),smoothstep(.0,.35,hot)); c=mix(c,vec3(1.,.74,.32),smoothstep(.3,.95,hot)); sum+=tr*c*(h*h*34.+h*7.)*dt; tr*=exp(-h*dt*2.4); } t+=dt; }
        gl_FragColor=vec4(sum*uGain,(1.-tr)*.7); }`,
    }));
  }
  step(r: THREE.WebGLRenderer, dt: number, time: number, fuel: number, wind: number) {
    const run = (p: Pass) => { p.u.uS.value = this.state[0].texture; p.render(r, this.state[1]); this.state.reverse(); };
    this.advect.u.uDt.value = this.force.u.uDt.value = dt; this.force.u.uTime.value = time; this.force.u.uFuel.value = fuel; this.force.u.uWind.value = wind;
    run(this.advect); run(this.force);
    this.divergence.u.uS.value = this.state[0].texture; this.divergence.render(r, this.div); this.jacobi.u.uD.value = this.div.texture;
    for (let i = 0; i < JACOBI; i++) { this.jacobi.u.uS.value = this.pressure[0].texture; this.jacobi.render(r, this.pressure[1]); this.pressure.reverse(); }
    this.project.u.uP.value = this.pressure[0].texture; run(this.project);
    this.mesh.material.uniforms.uS.value = this.state[0].texture; this.mesh.material.uniforms.uTime.value = time;
  }
  dispose() { [...this.state, ...this.pressure, this.div].forEach((t) => t.dispose()); [this.advect, this.force, this.divergence, this.jacobi, this.project].forEach((p) => p.dispose()); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
