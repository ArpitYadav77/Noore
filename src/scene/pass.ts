import * as THREE from "three";
import { FULLSCREEN } from "./glsl";

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
geometry.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/** One full-screen shader pass. */
export class Pass {
  readonly material: THREE.ShaderMaterial; private scene = new THREE.Scene();
  constructor(fragmentShader: string, uniforms: Record<string, THREE.IUniform>, options: THREE.ShaderMaterialParameters = {}) {
    this.material = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN, fragmentShader: `precision highp float; varying vec2 vUv;\n${fragmentShader}`, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...options });
    const mesh = new THREE.Mesh(geometry, this.material); mesh.frustumCulled = false; this.scene.add(mesh);
  }
  get u() { return this.material.uniforms; }
  render(r: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) { r.setRenderTarget(target); r.render(this.scene, camera); }
  dispose() { this.material.dispose(); }
}
export const target = (w: number, h: number, o: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, ...o });
