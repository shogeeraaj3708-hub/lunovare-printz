/**
 * Dev-only photo studio (open /studio.html while `npm run dev` is running).
 * Renders the concept images in public/images from the 3D jersey.
 * Not part of the production build. Add ?shot=name to preview one shot.
 */
import '@fontsource/anton'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { HERO_DESIGN, type Design } from './artwork'
import { JerseyModel, type JerseyHandle } from './JerseyModel'
import { StudioSet } from './StudioSet'
import { StudioLights } from './StudioLights'

interface Shot {
  name: string
  size: [number, number]
  design: Design
  wall?: string
  /** Stand the jersey in the hero's light tunnel. */
  set?: { glow: number; warm: number; wash: number }
  rot?: [number, number, number]
  dist?: number
  look?: [number, number]
  fabric?: number
  stretch?: number
  blank?: boolean
  decals?: boolean
  jpg?: boolean
}
const mk = (base: string, accent: string, dark: string, text: string, collar: string, pattern: Design['pattern'], name: string, number: string, sponsor: string): Design =>
  ({ base, accent, dark, text, collar, pattern, name, number, sponsor })

const navy = mk('#12275c', '#f2b705', '#081433', '#ffffff', '#f2b705', 'chevron', 'PLAYER', '10', 'YOUR SCHOOL')
const green = mk('#0b5d3b', '#0f8a55', '#04261a', '#ffffff', '#ffffff', 'hoops', 'CAPTAIN', '7', 'YOUR TEAM')
const mono = mk('#f1efea', '#c9c5bc', '#141414', '#141414', '#141414', 'pinstripe', 'CREW', '01', 'YOUR COMPANY')
const red = mk('#b3121d', '#e8323c', '#2a0508', '#ffffff', '#2a0508', 'halftone', 'STRIKER', '9', 'YOUR CLUB')
const teal = mk('#06343b', '#12b5b0', '#7ce0d3', '#ffffff', '#12b5b0', 'waves', 'RUNNER', '21', 'YOUR EVENT')
const black = mk('#141414', '#ff5a00', '#2b2b2b', '#ffffff', '#ff5a00', 'sash', 'YOUR NAME', '26', 'YOUR BRAND')
const swatch = (base: string, collar = '#0d0d0d') => mk(base, base, base, '#ffffff', collar, 'plain', '', '', '')
const dark = '#171717'

const SHOTS: Shot[] = [
  { name: 'work-01', size: [1200, 1500], design: HERO_DESIGN, rot: [0, -0.35, 0], wall: dark },
  { name: 'work-02', size: [1500, 1100], design: green, rot: [0.05, 0.5, 0], wall: '#0c2a1e', dist: 2 },
  { name: 'work-03', size: [1200, 1200], design: navy, rot: [0, 0.18, 0], wall: '#0d1836' },
  { name: 'work-04', size: [1200, 1600], design: red, rot: [0, Math.PI + 0.3, 0], wall: '#2a0b0d', dist: 2.5 },
  { name: 'work-05', size: [1000, 1550], design: mono, rot: [0, -0.4, 0], wall: '#6f6c67', dist: 2.75 },
  { name: 'work-06', size: [1200, 1500], design: teal, rot: [0, 0.3, 0], wall: '#0a2327' },
  { name: 'work-07', size: [1200, 1200], design: black, rot: [0, Math.PI - 0.35, 0], wall: '#c44a08' },
  { name: 'work-08', size: [1500, 1100], design: navy, rot: [0, Math.PI + 0.4, 0], wall: '#0d1836', dist: 1.3, look: [0, 0.12] },
  { name: 'fabric-eyelet', size: [1500, 1150], design: swatch('#ff5a00'), rot: [0.1, -0.5, 0.25], dist: 0.26, look: [0.02, -0.05], decals: false },
  { name: 'fabric-lycra', size: [1500, 1150], design: swatch('#9a9ca3'), rot: [0, -0.35, 0], dist: 0.5, look: [0.03, 0.03], decals: false, fabric: 1, stretch: 1 },
  { name: 'detail-badge', size: [1200, 1000], design: HERO_DESIGN, rot: [0, -0.35, 0], dist: 0.42, look: [0.075, 0.17] },
  { name: 'detail-print', size: [1400, 1000], design: HERO_DESIGN, rot: [0, 0.35, 0.1], dist: 0.95, look: [-0.04, -0.14] },
  { name: 'back-blank', size: [1100, 1200], design: { ...black, name: '', number: '' }, rot: [0, Math.PI, 0], dist: 2.05, look: [0, 0], wall: dark },
  ...([['orange', '#ff5a00'], ['red', '#b3121d'], ['blue', '#1746b8'], ['green', '#0b6b43'], ['white', '#efede8']] as const).map(
    ([n, c]): Shot => ({ name: `colour-${n}`, size: [900, 900], design: swatch(c, c), rot: [0, -0.25, 0], dist: 2, decals: false, wall: dark })),
  { name: 'hero-front', size: [1200, 1200], design: HERO_DESIGN, blank: true, rot: [0, -0.2, 0], dist: 2.35, set: { glow: 0.85, warm: 1, wash: 1 } },
  { name: 'hero-custom', size: [1200, 1200], design: HERO_DESIGN, rot: [0, -0.2, 0], dist: 2.35, set: { glow: 0.8, warm: 0.12, wash: 1 } },
  { name: 'social', size: [1200, 630], design: HERO_DESIGN, rot: [0, -0.3, 0], dist: 2.2, set: { glow: 0.85, warm: 0.12, wash: 1 }, jpg: true },
]

function Rig({ shot, save, done }: { shot: Shot; save: boolean; done: () => void }) {
  const { gl, scene, camera } = useThree()
  const [handle, setHandle] = useState<JerseyHandle>()
  const ready = useCallback((h: JerseyHandle) => setHandle(h), [])
  useEffect(() => {
    if (!handle) return
    const u = handle.uniforms
    const on = shot.blank ? 0 : 1
    u.uColour.value = u.uGraphic.value = on
    u.uReveal.value.fill(shot.decals === false ? 0 : on)
    u.uFabric.value = shot.fabric ?? 0
    u.uStretch.value = shot.stretch ?? 0
    handle.collar.color.set(shot.blank ? '#e9e7e3' : shot.design.collar)
    const cam = camera as THREE.PerspectiveCamera
    const [lx, ly] = shot.look ?? [0, 0]
    cam.position.set(lx, ly + (shot.set ? 0.14 : 0), shot.dist ?? 2.2)
    cam.near = 0.05
    cam.aspect = shot.size[0] / shot.size[1]
    cam.updateProjectionMatrix()
    cam.lookAt(lx, ly, 0)
    let n = 0
    const id = setInterval(async () => {
      gl.render(scene, cam)
      if (++n < (shot.set ? 32 : 4)) return // the tunnel needs time to power up
      clearInterval(id)
      if (!save) return
      const type = shot.jpg ? 'image/jpeg' : 'image/webp'
      const blob = await new Promise<Blob | null>((r) => gl.domElement.toBlob(r, type, 0.84))
      await fetch(`/__save?name=${shot.name}.${shot.jpg ? 'jpg' : 'webp'}`, { method: 'POST', body: blob })
      done()
    }, 120)
    return () => clearInterval(id)
  }, [handle, shot, save, done, gl, scene, camera])
  return (
    <>
      <StudioLights />
      <group rotation={shot.rot}>
        <JerseyModel design={shot.design} textureSize={4096} onReady={ready} />
      </group>
      {shot.set && <StudioSet levels={{ ...shot.set, dist: shot.dist ?? 2.2 }} reflect on />}
      {shot.wall && (
        <mesh position={[0, 0, -0.42]} receiveShadow>
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial color={shot.wall} emissive={shot.wall} emissiveIntensity={0.55} roughness={0.95} envMapIntensity={0.5} />
        </mesh>
      )}
    </>
  )
}

function Studio() {
  const q = new URLSearchParams(location.search)
  const only = q.get('shot')
  const list = only ? SHOTS.filter((s) => only.split(',').includes(s.name)) : SHOTS
  const save = q.has('save')
  const [i, setI] = useState(0)
  const next = useCallback(() => setI((v) => v + 1), [])
  const shot = list[i]
  useEffect(() => { document.title = shot ? `${i + 1}/${list.length} ${shot.name}` : 'DONE' }, [shot, i, list.length])
  if (!shot) return <h1>DONE</h1>
  const k = Math.min(1, innerWidth / shot.size[0], innerHeight / shot.size[1])
  return (
    <div style={{ width: shot.size[0], height: shot.size[1], transform: `scale(${k})`, transformOrigin: '0 0' }}>
      <Canvas key={shot.name} shadows dpr={1} camera={{ fov: 28 }} gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.2 }} resize={{ offsetSize: true }}>
        <color attach="background" args={['#0b0b0b']} />
        <Suspense fallback={null}><Rig shot={shot} save={save} done={next} /></Suspense>
      </Canvas>
    </div>
  )
}

await document.fonts.load('40px Anton')
createRoot(document.getElementById('root')!).render(<Studio />)
