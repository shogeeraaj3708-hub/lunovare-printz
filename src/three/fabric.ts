import * as THREE from 'three'
import { DECALS, decalRects, drawArtwork, drawDecals, drawSeams, type Design } from './artwork'

const TILE = 512
type HeightFn = (x: number, y: number) => number

/** Bakes a tileable height function into a normal map, with height kept in alpha. */
function normalTile(height: HeightFn, strength: number) {
  const data = new Uint8Array(TILE * TILE * 4)
  const at = (x: number, y: number) => height(((x + TILE) % TILE) / TILE, ((y + TILE) % TILE) / TILE)
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength
      const dy = (at(x, y - 1) - at(x, y + 1)) * strength
      const l = Math.hypot(dx, dy, 1)
      data.set([(dx / l / 2 + 0.5) * 255, (dy / l / 2 + 0.5) * 255, (1 / l / 2 + 0.5) * 255, at(x, y) * 255], (y * TILE + x) * 4)
    }
  const t = new THREE.DataTexture(data, TILE, TILE, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/**
 * Eyelet, modelled on the real cloth (material/Eyelet.webp): a soft, puffy
 * knit whose yarn parts into brick-laid rows of wide, shallow openings.
 */
const eyelet: HeightFn = (x, y) => {
  const tau = Math.PI * 2
  const row = Math.cos((y - 0.25) * tau * 2)
  const brick = Math.cos((x - 0.25) * tau) * Math.cos((y - 0.25) * tau)
  const part = 0.5 * brick + 0.5 * row // 1 at the heart of an opening, -1 on the fullest yarn
  const open = step(0.02, 0.86, part)
  // two-ply loops: five wales by eight courses in each repeat
  const wale = Math.cos(x * tau * 5)
  const loop = 0.5 + 0.5 * wale * Math.cos((y * 8 + 0.18 * Math.cos(x * tau * 10)) * tau)
  const puff = 0.72 - 0.2 * part
  return Math.min(1, puff + 0.08 * loop - open * (0.3 - 0.14 * loop))
}
/** Lycra: smooth, tight vertical knit loops. */
const lycra: HeightFn = (x, y) => {
  const col = (x * 12) % 1
  const v = Math.abs(col - 0.5) * 2
  const loop = 0.5 + 0.5 * Math.sin((y * 14 + (col < 0.5 ? col : 1 - col) * 1.1) * Math.PI * 2)
  return 0.62 + 0.22 * (1 - v * v) + 0.14 * loop
}
const rib: HeightFn = (x) => 0.5 + 0.5 * Math.cos(x * Math.PI * 2 * 4)

const canvasTexture = (el: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(el)
  t.flipY = false
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

export const DECAL_COUNT = Object.keys(DECALS).length

export function createUniforms(design: Design, size: number) {
  return {
    uArt: { value: canvasTexture(drawArtwork(design, size)) },
    uDecals: { value: canvasTexture(drawDecals(design, size)) },
    uSeams: { value: canvasTexture(drawSeams(Math.min(size, 2048)), false) },
    uLycra: { value: normalTile(lycra, 4.4) },
    uBlank: { value: new THREE.Color('#e9e7e3') },
    uTint: { value: new THREE.Color(design.base) },
    uColour: { value: 0 }, // 0-1 wipe: blank -> flat team colour
    uGraphic: { value: 0 }, // 0-1 wipe: flat colour -> full artwork
    uReveal: { value: new Array<number>(DECAL_COUNT).fill(0) },
    uRects: { value: decalRects().map((r) => new THREE.Vector4(...r)) },
    uFabric: { value: 0 }, // 0 eyelet, 1 lycra
    uStretch: { value: 0 },
  }
}
export type FabricUniforms = ReturnType<typeof createUniforms>

/** Two hands pulling the chest sideways: bulge, neck-in and radiating tension folds. */
const PULL = /* glsl */ `
uniform float uStretch;
vec3 pullCloth(vec3 p) {
  float front = smoothstep(-0.02, 0.05, p.z);
  vec3 q = p;
  float band = exp(-pow((p.y - 0.02) / 0.13, 2.0)) * front;
  q.x += uStretch * 0.075 * band * sin(clamp(p.x / 0.2, -1.0, 1.0) * 1.5708);
  q.y += uStretch * -0.16 * (p.y - 0.02) * exp(-pow(p.x / 0.13, 2.0)) * exp(-pow((p.y - 0.02) / 0.2, 2.0)) * front;
  for (int i = 0; i < 2; i++) {
    vec2 g = vec2(i == 0 ? -0.15 : 0.15, 0.02);
    vec2 d = p.xy - g;
    float r = length(d);
    q.z += uStretch * 0.03 * exp(-r * r / 0.005) * front;
    float a = atan(d.y, d.x * (i == 0 ? 1.0 : -1.0));
    float fold = sin(a * 9.0) * exp(-pow((r - 0.08) / 0.055, 2.0)) * smoothstep(1.9, 0.6, abs(a));
    q.z += uStretch * 0.0016 * fold * front;
  }
  return q;
}`

export function createFabric(uniforms: FabricUniforms) {
  const normalMap = normalTile(eyelet, 27)
  // UV (0..1, 0..1) spans 1.8 m x 0.9 m; one repeat of the knit is 3.8 mm of cloth
  normalMap.repeat.set(1.8 / 0.0038, 0.9 / 0.0038)
  const mat = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide, vertexColors: true, roughness: 0.78, metalness: 0, normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8), sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff'),
  })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${PULL}\nvarying vec2 vCloth;`)
      .replace('#include <beginnormal_vertex>', /* glsl */ `#include <beginnormal_vertex>
        vCloth = uv;
        if (uStretch > 0.001) {
          vec3 t1 = normalize(cross(objectNormal, vec3(0.01, 1.0, 0.02)));
          vec3 t2 = cross(objectNormal, t1);
          vec3 p0 = pullCloth(position);
          objectNormal = normalize(cross(pullCloth(position + t1 * 0.003) - p0, pullCloth(position + t2 * 0.003) - p0));
        }`)
      .replace('#include <begin_vertex>', 'vec3 transformed = pullCloth(position);')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec2 vCloth;
        uniform sampler2D uArt, uDecals, uSeams, uLycra;
        uniform vec3 uBlank, uTint;
        uniform float uColour, uGraphic, uFabric;
        uniform float uReveal[${DECAL_COUNT}];
        uniform vec4 uRects[${DECAL_COUNT}];
        // print head travelling up the cloth; y = glow at the wet edge
        vec2 wipe(float p, float v) {
          float edge = mix(1.0, -0.06, p);
          return vec2(smoothstep(edge, edge + 0.012, v), smoothstep(0.03, 0.0, abs(v - edge)) * step(0.001, p) * step(p, 0.999));
        }`)
      .replace('#include <map_fragment>', /* glsl */ `
        vec2 w1 = wipe(uColour, vCloth.y), w2 = wipe(uGraphic, vCloth.y);
        vec3 cloth = mix(uBlank, uTint, w1.x);
        cloth = mix(cloth, texture2D(uArt, vCloth).rgb, w2.x);
        vec4 decal = texture2D(uDecals, vCloth);
        float show = 0.0;
        for (int i = 0; i < ${DECAL_COUNT}; i++) {
          vec4 r = uRects[i];
          if (vCloth.x > r.x && vCloth.x < r.z && vCloth.y > r.y && vCloth.y < r.w)
            show = smoothstep(0.0, 0.12, uReveal[i] * 1.12 - (vCloth.x - r.x) / (r.z - r.x));
        }
        cloth = mix(cloth, decal.rgb / max(decal.a, 0.01), decal.a * show);
        cloth *= texture2D(uSeams, vCloth).rgb;
        // holes dissolve into the weave as they shrink below a pixel or two
        float uDetail = mix(0.12, 1.0, smoothstep(0.24, 0.05, length(fwidth(vNormalMapUv))));
        float hole = mix(smoothstep(0.22, 0.86, texture2D(normalMap, vNormalMapUv).a), 1.0, uFabric);
        cloth *= mix(1.0, mix(0.58, 1.0, clamp(hole, 0.0, 1.0)), uDetail);
        diffuseColor.rgb *= cloth;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.46, uFabric);')
      .replace('#include <normal_fragment_maps>', /* glsl */ `
        vec3 mapN = mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(uLycra, vNormalMapUv).xyz, uFabric) * 2.0 - 1.0;
        mapN.xy *= normalScale * uDetail;
        normal = normalize(tbn * mapN);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1.0, 0.35, 0.0) * (w1.y + w2.y) * 0.9;')
  }
  return mat
}

export function createCollarMaterial() {
  const normalMap = normalTile(rib, 18)
  return new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide, vertexColors: true, roughness: 0.8, normalMap, normalScale: new THREE.Vector2(0.9, 0.9), color: '#e9e7e3',
  })
}
