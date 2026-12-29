import { MeshReflectorMaterial, Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * The set the jersey stands in: a players' tunnel cut into a fluted wall,
 * with light frames receding into the dark and a polished floor.
 * Everything is mirrored about the floor plane, so a see-through floor
 * already shows a reflection on devices that skip the real one.
 */
export interface SetLevels {
  glow: number // brightness of the light frames
  warm: number // light frames: 1 brand orange, 0 white
  wash: number // glow on the walls: 1 brand orange, 0 white
  dist: number // camera distance, keeps the haze behind the jersey
}

const FLOOR = -0.55
const HALF = 0.72 // half width of the tunnel mouth
const TOP = 0.64
const WALL = -1.05
const FRAMES = [WALL + 0.012, -1.95, -3, -4.3]
const ORANGE = new THREE.Color('#ff5a00')
const WHITE = new THREE.Color('#fff1e4')

/** Half-round vertical flutes; real geometry, so they catch light as the camera moves. */
function flutes(x0: number, x1: number, y0: number, y1: number, pitch = 0.085, depth = 0.034) {
  const count = Math.round((x1 - x0) / pitch), seg = 8
  const p: number[] = [], n: number[] = [], idx: number[] = []
  const w = (x1 - x0) / count
  for (let f = 0; f < count; f++) {
    for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * Math.PI
      const x = x0 + w * (f + 0.5 - Math.cos(a) * 0.5), z = Math.sin(a) * depth
      const nx = -Math.cos(a) / w * 2, nz = Math.sin(a) / depth, l = Math.hypot(nx, nz)
      p.push(x, y0, z, x, y1, z)
      n.push(nx / l, 0, nz / l, nx / l, 0, nz / l)
      if (s < seg) {
        const i = (f * (seg + 1) + s) * 2
        idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3))
  g.setIndex(idx)
  return g
}

const glowVertex = /* glsl */ `
varying vec2 vP;
void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

/** A thin tube of light and its halo, from the distance to a rectangle outline. */
const frameFragment = /* glsl */ `
varying vec2 vP;
uniform vec3 uColor; uniform vec2 uHalf; uniform float uPower;
void main() {
  vec2 q = abs(vP) - uHalf;
  float d = abs(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0));
  float core = smoothstep(0.0095, 0.0055, d);
  float halo = 0.30 * exp(-d * 26.0) + 0.10 * exp(-d * 6.5);
  halo *= smoothstep(0.55, 0.2, d);
  vec3 c = uColor * halo + mix(uColor, vec3(1.0, 0.93, 0.86), 0.55) * core * 1.5;
  gl_FragColor = vec4(c * uPower, 1.0);
  #include <colorspace_fragment>
}`

/** Overhead spotlight made visible by haze in the air. */
const beamFragment = /* glsl */ `
varying vec2 vP;
uniform float uPower, uTime;
void main() {
  float down = (0.95 - vP.y) / 1.5;
  float spread = mix(0.16, 0.74, down);
  float beam = smoothstep(1.0, 0.0, abs(vP.x) / spread);
  float drift = 0.82 + 0.18 * sin(vP.x * 7.0 + vP.y * 4.0 + uTime * 0.35) * sin(vP.y * 6.0 - uTime * 0.22);
  float a = beam * beam * drift * smoothstep(1.02, 0.35, down) * smoothstep(0.0, 0.1, down);
  gl_FragColor = vec4(vec3(1.0, 0.95, 0.9) * a * uPower, 1.0);
  #include <colorspace_fragment>
}`

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false } as const

interface Props {
  levels: SetLevels
  /** Real blurred reflections; needs a second render of the scene. */
  reflect: boolean
  /** Starts the power-up sequence. */
  on: boolean
}

export function StudioSet({ levels, reflect, on }: Props) {
  const parts = useMemo(() => {
    const low = 2 * FLOOR - 2.4
    const half = new THREE.Vector2(HALF, TOP - FLOOR)
    return {
      left: flutes(-6.5, -HALF - 0.02, low, 2.4),
      right: flutes(HALF + 0.02, 6.5, low, 2.4),
      over: flutes(-HALF - 0.02, HALF + 0.02, TOP + 0.02, 2.4),
      under: flutes(-HALF - 0.02, HALF + 0.02, low, 2 * FLOOR - TOP - 0.02),
      wall: new THREE.MeshStandardMaterial({ color: '#221f1d', roughness: 0.42, metalness: 0.35, envMapIntensity: 0.22 }),
      frames: FRAMES.map(() => new THREE.ShaderMaterial({
        ...additive, vertexShader: glowVertex, fragmentShader: frameFragment,
        uniforms: { uColor: { value: ORANGE.clone() }, uHalf: { value: half }, uPower: { value: 0 } },
      })),
      beam: new THREE.ShaderMaterial({
        ...additive, vertexShader: glowVertex, fragmentShader: beamFragment,
        uniforms: { uPower: { value: 0 }, uTime: { value: 0 } },
      }),
    }
  }, [])
  useEffect(() => () => {
    for (const p of [parts.left, parts.right, parts.over, parts.under, parts.wall, parts.beam, ...parts.frames]) p.dispose()
  }, [parts])

  const lamps = useRef<THREE.Group>(null)
  const fog = useRef<THREE.Fog>(null)
  const boot = useRef(0)
  const time = useRef(0)
  const tint = useMemo(() => new THREE.Color(), [])
  const wash = useMemo(() => new THREE.Color(), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = (time.current += dt)
    if (on) boot.current = Math.min(1, boot.current + dt / 2.4)
    tint.lerpColors(WHITE, ORANGE, levels.warm)
    wash.lerpColors(WHITE, ORANGE, levels.wash)
    let mouth = 0
    parts.frames.forEach((m, i) => {
      // the tunnel lights up from the far end towards the visitor
      const start = (FRAMES.length - 1 - i) * 0.2
      const lit = THREE.MathUtils.smoothstep(boot.current, start, start + 0.35)
      const breathe = 1 + 0.12 * Math.sin(t * 0.9 + i * 1.1)
      const power = levels.glow * lit * breathe
      if (i === 0) mouth = power
      m.uniforms.uPower.value = power * [1, 0.7, 0.5, 0.42][i]
      m.uniforms.uColor.value.copy(tint)
    })
    parts.beam.uniforms.uPower.value = 0.1 * levels.glow * THREE.MathUtils.smoothstep(boot.current, 0.5, 1)
    parts.beam.uniforms.uTime.value = t
    lamps.current?.children.forEach((l) => {
      const lamp = l as THREE.PointLight
      lamp.color.copy(wash)
      lamp.intensity = mouth * lamp.userData.power
    })
    if (fog.current) {
      fog.current.near = levels.dist + 0.7
      fog.current.far = levels.dist + 7
    }
  })

  const frameSize: [number, number] = [2 * HALF + 1.1, 2 * (TOP - FLOOR) + 1.1]
  const tunnelH = 2 * (TOP - FLOOR)
  return (
    <group>
      <fog ref={fog} attach="fog" args={['#0b0b0b', 3, 9]} />
      {[parts.left, parts.right, parts.over, parts.under].map((g, i) => <mesh key={i} geometry={g} material={parts.wall} position={[0, 0, WALL]} />)}

      <mesh position={[0, FLOOR, (WALL - 5.2) / 2]}>
        <boxGeometry args={[2 * HALF + 0.04, tunnelH + 0.04, 5.2 + WALL]} />
        <meshStandardMaterial side={THREE.BackSide} color="#171514" roughness={0.38} metalness={0.5} envMapIntensity={0.15} />
      </mesh>

      {FRAMES.map((z, i) => (
        <mesh key={z} position={[0, FLOOR, z]} material={parts.frames[i]} renderOrder={i === 0 ? 2 : 1}>
          <planeGeometry args={frameSize} />
        </mesh>
      ))}

      <group ref={lamps}>
        <pointLight position={[-HALF - 0.16, 0.15, WALL + 0.3]} distance={2.2} userData={{ power: 0.75 }} />
        <pointLight position={[HALF + 0.16, 0.15, WALL + 0.3]} distance={2.2} userData={{ power: 0.75 }} />
        <pointLight position={[0, 0.05, -2.6]} distance={3} userData={{ power: 0.4 }} />
      </group>

      <mesh position={[0, 0, -0.5]} material={parts.beam} renderOrder={3}><planeGeometry args={[1.7, 1.9]} /></mesh>
      <Sparkles count={reflect ? 70 : 30} scale={[2.6, 1.3, 1.6]} position={[0, 0.1, -0.3]} size={0.9} speed={0.12} opacity={0.32} color="#ffe9d6" noise={0.6} />

      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR, 0]} receiveShadow>
        <planeGeometry args={[14, 12]} />
        {reflect ? (
          <MeshReflectorMaterial
            resolution={768} blur={[260, 70]} mixBlur={0.9} mixStrength={42} mirror={0.7}
            color="#161413" roughness={0.7} metalness={0.55} envMapIntensity={0.12}
          />
        ) : (
          <meshStandardMaterial color="#0c0b0b" roughness={0.5} metalness={0.4} envMapIntensity={0.15} transparent opacity={0.74} />
        )}
      </mesh>
    </group>
  )
}
