import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createStepScroll } from './stepScroll'

gsap.registerPlugin(ScrollTrigger)

/** Everything the scroll timeline controls. The 3D scene reads this each frame. */
export const createRig = () => ({
  rotX: 0, rotY: -0.3,
  dist: 2.15, // camera distance in metres
  lookX: 0, lookY: 0, // point on the jersey the camera frames
  shiftX: 0, shiftY: 0, // screen offset of the jersey, in viewport fractions
  float: 1,
  key: 1, // key light level
  rim: 1,
  glow: 1, warm: 1, wash: 1, // tunnel lights: brightness, then frame and wall colour from white (0) to orange (1)
  fabric: 0, stretch: 0,
  colour: 0, graphic: 0,
  logo: 0, sponsor: 0, frontNumber: 0, badges: 0, name: 0, number: 0,
})
export type Rig = ReturnType<typeof createRig>

/** Moves from the very first frame, then glides to rest: a scroll is answered at once. */
const swift = (p: number) => (p >= 1 ? 1 : (1 - (1 - p) ** 2.6) * (1 - Math.exp(-p * 14)))

/**
 * Builds the scroll story. Times are seconds, and each scene is played in full
 * by a single scroll, swipe or key press (see stepScroll.ts).
 */
export function buildTimeline(root: HTMLElement, rig: Rig, mobile: boolean, square: boolean) {
  const q = gsap.utils.selector(root)
  const wide = (d: number) => d * (mobile ? 2 : square ? 1.16 : 1.04) // narrow screens need more distance to fit the sleeves
  const lamp = (g: number) => g * (mobile ? 0.72 : 1) // the frames fill a phone screen, so they run dimmer
  const side = mobile ? 0 : square ? 0.215 : 0.21
  const up = mobile ? 0.2 : -0.03 // desktop sits just below the navigation
  Object.assign(rig, createRig(), { dist: wide(2.15), shiftX: side, shiftY: up, glow: lamp(1) })

  const tl = gsap.timeline({
    defaults: { ease: swift },
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true },
  })
  const show = (sel: string, at: number) => tl.fromTo(q(sel), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, at)
  const hide = (sel: string, at: number) => tl.to(q(sel), { autoAlpha: 0, y: -40, duration: 0.4, ease: 'power2.out' }, at)
  const scenes: number[] = [0]
  /** Adds one scene; `build` receives its start time. */
  const scene = (length: number, build: (t: number) => void) => {
    const start = scenes[scenes.length - 1]
    build(start)
    scenes.push(start + length)
  }

  // 1. push in until the eyelet knit fills the screen
  scene(1.5, (t) => {
    hide('[data-stage="1"]', t)
    tl.to(q('[data-cue]'), { autoAlpha: 0, duration: 0.2 }, t)
    tl.to(rig, { dist: mobile ? 0.34 : 0.3, lookX: -0.02, lookY: -0.24, rotY: -0.2, shiftX: mobile ? 0 : 0.12, shiftY: mobile ? 0.1 : 0, float: 0.15, key: 1.1, rim: 1.7, glow: lamp(0.6), duration: 1.5 }, t)
    tl.to(q('[data-scrim]'), { opacity: 1, duration: 0.7 }, t + 0.35)
    show('[data-stage="2"]', t + 0.65)
  })

  // 2. zoom out; the knit becomes smooth lycra
  scene(1.4, (t) => {
    hide('[data-stage="2"]', t)
    tl.to(rig, { dist: wide(1.95), lookX: 0, lookY: 0.02, rotY: 0.16, shiftX: mobile ? 0 : 0.23, shiftY: mobile ? 0.2 : -0.015, key: 0.9, rim: 1.2, glow: lamp(0.7), duration: 1.4 }, t)
    tl.to(rig, { fabric: 1, duration: 0.8 }, t)
    show('[data-stage="3"]', t + 0.55)
  })

  // 3. one stretch: pull, hold, spring back
  scene(1.9, (t) => {
    tl.to(rig, { dist: wide(1.1) * (mobile ? 0.8 : 1), rotY: -0.3, shiftX: mobile ? 0 : 0.25, shiftY: mobile ? 0.17 : 0, key: 0.8, rim: 1.5, duration: 0.95 }, t)
    tl.to(rig, { stretch: 1, duration: 0.9, ease: 'power2.out' }, t + 0.15)
    tl.to(rig, { stretch: 0, duration: 0.7, ease: 'back.out(2.2)' }, t + 1.2)
  })

  const items = q('[data-item]')
  const lit = (i: number, at: number) => tl.to(items[i], { color: '#ffffff', '--bar': 1, duration: 0.25 }, at)
  const print = (key: keyof Rig, at: number, duration = 0.55) => tl.to(rig, { [key]: 1, duration, ease: 'none' }, at)

  // 4. customisation, front: colour, graphics, logos, badges
  scene(2.9, (t) => {
    hide('[data-stage="3"]', t)
    tl.to(rig, { dist: wide(2.05), lookX: 0, lookY: 0, shiftX: side, shiftY: up, rotY: -0.12, float: 0.5, key: 1, rim: 1, glow: lamp(0.55), warm: 0.08, wash: 0.2, fabric: 0, duration: 1.2 }, t)
    tl.to(q('[data-scrim]'), { opacity: mobile ? 0 : 0.35, duration: 0.7 }, t)
    show('[data-stage="4"]', t + 0.35)
    print('colour', t + 0.3, 0.75); lit(0, t + 0.5)
    print('graphic', t + 0.95, 0.75); lit(1, t + 1.15)
    print('logo', t + 1.55); lit(2, t + 1.6)
    print('sponsor', t + 1.75); lit(3, t + 1.8)
    print('frontNumber', t + 1.95)
    tl.to(rig, { rotY: -0.62, duration: 1.1 }, t + 1.8)
    print('badges', t + 2.25); lit(4, t + 2.3)
  })

  // 5. customisation, back: name and number
  scene(2.1, (t) => {
    tl.to(rig, { rotY: -Math.PI - 0.15, duration: 1.4 }, t)
    print('name', t + 0.75); lit(5, t + 0.85)
    print('number', t + 1.2, 0.75); lit(6, t + 1.3)
  })

  // 6. final front-facing presentation: white frames, orange walls
  scene(1.8, (t) => {
    hide('[data-stage="4"]', t)
    tl.to(rig, { rotY: -Math.PI * 2, shiftX: 0, shiftY: mobile ? 0.08 : 0.03, dist: wide(2.25), float: 1, key: 1.15, rim: 1.4, glow: lamp(1), warm: 0.12, wash: 1, duration: 1.7 }, t)
    tl.to(q('[data-scrim],[data-shade]'), { opacity: 0, duration: 0.7 }, t)
    show('[data-stage="5"]', t + 0.7)
  })

  const total = scenes[scenes.length - 1]
  tl.set({}, {}, total) // pads the timeline to its exact length
  const releaseScroll = createStepScroll({
    durations: scenes.slice(1).map((end, i) => end - scenes[i]),
    stops: () => {
      const { start, end } = tl.scrollTrigger!
      return scenes.map((s) => Math.round(start + (s / total) * (end - start)))
    },
  })

  return () => {
    releaseScroll()
    tl.scrollTrigger?.kill()
    tl.kill()
    gsap.set(q('[data-stage],[data-item],[data-scrim],[data-shade],[data-cue]'), { clearProps: 'all' })
  }
}
