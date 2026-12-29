import { PerformanceMonitor, useProgress } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { HERO_DESIGN } from '../../three/artwork'
import { JerseyModel, type JerseyHandle } from '../../three/JerseyModel'
import { StudioLights } from '../../three/StudioLights'
import { StudioSet } from '../../three/StudioSet'
import type { Rig } from './timeline'

interface Props {
  rig: Rig
  active: boolean
  lowPower: boolean
  ready: boolean
  onReady: () => void
  onProgress: (p: number) => void
  onLost: () => void
}

const BLANK = new THREE.Color('#e9e7e3')
const COLLAR = new THREE.Color(HERO_DESIGN.collar)
const FOV = 28

function Rigged({ rig, handle, group }: { rig: Rig; handle: RefObject<JerseyHandle | null>; group: RefObject<THREE.Group | null> }) {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])

  const time = useRef(0)
  const lean = useRef({ x: 0, y: 0 })
  useFrame(({ camera, scene, size }, delta) => {
    const g = group.current
    const h = handle.current
    if (!g || !h) return
    const dt = Math.min(delta, 0.05)
    const t = (time.current += dt)
    lean.current.x = THREE.MathUtils.damp(lean.current.x, pointer.current.x, 3, dt)
    lean.current.y = THREE.MathUtils.damp(lean.current.y, pointer.current.y, 3, dt)

    const f = rig.float
    g.rotation.set(
      rig.rotX + Math.sin(t * 0.7) * 0.018 * f + lean.current.y * 0.05 * f,
      rig.rotY + Math.sin(t * 0.5) * 0.06 * f + lean.current.x * 0.12 * f,
      Math.sin(t * 0.6) * 0.012 * f,
    )
    g.position.y = Math.sin(t * 0.9) * 0.012 * f

    // a slightly raised camera shows the floor; pointer movement adds parallax
    camera.position.set(rig.lookX + lean.current.x * 0.07 * f * rig.dist, rig.lookY + rig.dist * 0.065 - lean.current.y * 0.025 * f * rig.dist, rig.dist)
    camera.lookAt(rig.lookX, rig.lookY, 0)
    // lens shift: slides the picture across the screen while the tunnel stays centred on the jersey
    ;(camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, -rig.shiftX * size.width, rig.shiftY * size.height, size.width, size.height)

    const u = h.uniforms
    u.uFabric.value = rig.fabric
    // a slight breathing tension while held, so the cloth never looks frozen
    u.uStretch.value = rig.stretch * (1 + Math.sin(t * 2.2) * 0.05)
    u.uColour.value = rig.colour
    u.uGraphic.value = rig.graphic
    const r = u.uReveal.value
    r[0] = rig.logo; r[1] = rig.sponsor; r[2] = rig.frontNumber; r[3] = r[4] = rig.badges; r[5] = rig.name; r[6] = rig.number
    h.collar.color.lerpColors(BLANK, COLLAR, THREE.MathUtils.smoothstep(rig.colour, 0.75, 1))
    scene.environmentIntensity = rig.rim
    const light = scene.getObjectByName('key') as THREE.DirectionalLight | undefined
    if (light) light.intensity = 2.9 * rig.key
  })
  return null
}

/** Compiles shaders and uploads textures before the loader lifts, so scrolling never hitches. */
function Warmup({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let live = true
    gl.compileAsync(scene, camera).catch(() => {}).then(() => requestAnimationFrame(() => requestAnimationFrame(() => live && onReady())))
    return () => { live = false }
  }, [gl, scene, camera, onReady])
  return null
}

function Progress({ onProgress }: { onProgress: (p: number) => void }) {
  const progress = useProgress((s) => s.progress)
  useEffect(() => onProgress(progress), [progress, onProgress])
  return null
}

export default function JerseyScene({ rig, active, lowPower, ready, onReady, onProgress, onLost }: Props) {
  const handle = useRef<JerseyHandle>(null)
  const group = useRef<THREE.Group>(null)
  const [loaded, setLoaded] = useState(false)
  const max = useMemo(() => Math.min(devicePixelRatio, lowPower ? 1.5 : 1.75), [lowPower])
  const [dpr, setDpr] = useState(max)
  const [reflect, setReflect] = useState(!lowPower)
  const setHandle = useCallback((h: JerseyHandle) => {
    handle.current = h
    setLoaded(true)
  }, [])

  return (
    <>
      <Progress onProgress={onProgress} />
      <Canvas
        shadows={lowPower ? false : 'percentage'} dpr={dpr} frameloop={active ? 'always' : 'never'}
        camera={{ fov: FOV, near: 0.05, far: 16, position: [0, 0, 2.15] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
        onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onLost() })}
        style={{ pointerEvents: 'none' }}
      >
        <PerformanceMonitor onDecline={() => {
          const floor = Math.min(1, max)
          // sharpness goes first, then the mirror floor
          if (dpr <= floor) setReflect(false)
          setDpr(Math.max(floor, dpr - 0.25))
        }} onIncline={() => setDpr((d) => Math.min(max, d + 0.25))} flipflops={3}>
          <StudioLights shadows={!lowPower} resolution={lowPower ? 128 : 256} />
          <StudioSet levels={rig} reflect={reflect} on={ready} />
          <Suspense fallback={null}>
            <group ref={group}>
              <JerseyModel design={HERO_DESIGN} textureSize={lowPower ? 2048 : 4096} onReady={setHandle} />
            </group>
            <Rigged rig={rig} handle={handle} group={group} />
            {loaded && <Warmup onReady={onReady} />}
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </>
  )
}
