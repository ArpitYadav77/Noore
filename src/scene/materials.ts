import * as THREE from "three";
import { FIELD, FLOOR_AREA } from "./bake";
import { NOISE } from "./glsl";

export interface Shared { uTime: THREE.IUniform<number>; uWet: THREE.IUniform<number>; uRain: THREE.IUniform<number>; uNoise: THREE.IUniform<THREE.Texture | null> }
/** World position for any standard material, including instanced meshes. */
const world = (s: { vertexShader: string; fragmentShader: string }) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 wp0=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp0=instanceMatrix*wp0;\n#endif\nvW=(modelMatrix*wp0).xyz;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vW;`);
};
/** Carved stone: grain in the colour, fine bumps in the normal, and darker, shinier where rain has run down it. */
export function stone(color: string, shared: Shared, o: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o });
  m.onBeforeCompile = (s) => {
    world(s); s.uniforms.uWet = shared.uWet; s.uniforms.uNoise = shared.uNoise; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uWet; uniform sampler2D uNoise;")
      .replace("#include <color_fragment>", "#include <color_fragment>\nvec2 sp=vec2(vW.x+vW.z*.83,vW.y+(vW.x-vW.z)*.61); float grain=clamp((texture2D(uNoise,sp*.55).x*.55+texture2D(uNoise,sp*1.9).w*.45-.5)*1.7+.5,0.,1.); float streak=texture2D(uNoise,vec2((vW.x+vW.z)*.9,vW.y*.07)).y; float damp=uWet*smoothstep(.42,.72,streak)*.8; diffuseColor.rgb*=(.78+.36*grain)*(1.-.42*damp);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*(.85+.3*grain),.22,damp*.8);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{ float hh=grain*.012; vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(det)*normal+g*.6); }");
  };
  return m;
}
export const gold = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: "#f0b24a", metalness: 1, roughness: 0.27, ...o });

/**
 * Courtyard floor. Vertices are displaced into uneven slabs. A wetness mask compares the same height field with a
 * water level, so puddles collect in the hollows first. Puddles are mirror smooth and reflect the scene.
 */
export function floor(shared: Shared, relief: THREE.Texture, reflection: { tex: THREE.IUniform<THREE.Texture | null>; matrix: THREE.IUniform<THREE.Matrix4>; on: THREE.IUniform<number> }) {
  const m = new THREE.MeshStandardMaterial({ color: "#8d6a5c", roughness: 0.82 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uWet = shared.uWet; s.uniforms.uTime = shared.uTime; s.uniforms.uRain = shared.uRain; s.uniforms.uRefl = reflection.tex; s.uniforms.uReflM = reflection.matrix; s.uniforms.uReflOn = reflection.on; s.uniforms.uNoise = shared.uNoise; s.uniforms.uRelief = { value: relief }; s.uniforms.uArea = { value: FLOOR_AREA };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vW; varying vec4 vR; uniform mat4 uReflM;\n${NOISE}${FIELD}`).replace("#include <begin_vertex>", "vec3 transformed=vec3(position); transformed.y+=height(position.xz)-.03; vW=(modelMatrix*vec4(transformed,1.)).xyz; vR=uReflM*vec4(vW.x,0.,vW.z,1.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vW; varying vec4 vR; uniform float uWet,uTime,uRain,uReflOn; uniform sampler2D uRefl,uNoise,uRelief; uniform vec4 uArea;\n${NOISE}
      vec2 ripple(vec2 p){ vec2 g=vec2(0.); for(int k=0;k<2;k++){ vec2 q=p*(2.6+float(k)*1.3)+float(k)*17.; vec2 id=floor(q); float t=uTime*1.25+hash21(id)*7.; float cyc=fract(t); vec2 c=vec2(hash21(id+floor(t)),hash21(id-floor(t)))*.5+.25; vec2 d=fract(q)-c; float l=length(d); float w=sin((l-cyc*.42)*52.)*smoothstep(.09,0.,abs(l-cyc*.42))*(1.-cyc); g+=d/(l+1e-3)*w; } return g*uRain; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec2 P=vW.xz; vec4 rel=texture2D(uRelief,(P-uArea.xy)/uArea.zw); float hL=rel.z; float fine=texture2D(uNoise,P*1.7).w; float puddle=smoothstep(-.025,.035,mix(.16,.62,uWet)-hL)*smoothstep(.04,.2,uWet); float dampF=clamp(uWet*1.5,0.,1.);
      diffuseColor.rgb*=vec3(1.,.9,.86)*rel.w*(.8+.4*fine); diffuseColor.rgb*=mix(1.,.5,dampF*.75); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.42,puddle);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(.86,.38,dampF)-.16*fine,.045,puddle);")
      .replace("#include <normal_fragment_maps>", `vec2 fg=vec2(texture2D(uNoise,P*2.3).x,texture2D(uNoise,P*2.3+.37).y)-.5; vec3 nW=normalize(vec3(rel.xy+fg*.16,1.)).xzy; vec2 rp=vec2(texture2D(uNoise,P*.55+uTime*.012).x,texture2D(uNoise,P*.55-uTime*.012).y)*.05-.025; if(uRain>.01) rp+=ripple(P)*.16; nW=normalize(mix(nW,vec3(rp.x,1.,rp.y),puddle)); normal=normalize((viewMatrix*vec4(nW,0.)).xyz);`)
      .replace("#include <opaque_fragment>", `{ vec3 V=normalize(cameraPosition-vW); float fr=.03+.97*pow(1.-clamp(dot(V,nW),0.,1.),5.); vec2 uvR=vR.xy/vR.w+nW.xz*mix(.05,.12,puddle); float gloss=mix(.42*dampF*dampF,1.,puddle); vec3 mirror=textureLod(uRefl,uvR,mix(3.6,.0,puddle)).rgb; outgoingLight+=min(mirror,vec3(9.))*fr*gloss*uReflOn*1.5; }
      #include <opaque_fragment>`);
  };
  return m;
}
