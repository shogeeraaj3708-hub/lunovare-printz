import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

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

/** Builds the scroll-scrubbed story. Times are arbitrary units; total is ~104. */
export function buildTimeline(root: HTMLElement, rig: Rig, mobile: boolean, square: boolean) {
  const q = gsap.utils.selector(root)
  const wide = (d: number) => d * (mobile ? 2 : square ? 1.16 : 1.04) // narrow screens need more distance to fit the sleeves
  const lamp = (g: number) => g * (mobile ? 0.72 : 1) // the frames fill a phone screen, so they run dimmer
  const side = mobile ? 0 : square ? 0.215 : 0.21
  const up = mobile ? 0.2 : -0.03 // desktop sits just below the navigation
  Object.assign(rig, createRig(), { dist: wide(2.15), shiftX: side, shiftY: up, glow: lamp(1) })

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.9 },
  })
  const show = (sel: string, at: number) => tl.fromTo(q(sel), { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 4, ease: 'power2.out' }, at)
  const hide = (sel: string, at: number) => tl.to(q(sel), { autoAlpha: 0, y: -48, duration: 3, ease: 'power2.in' }, at)

  // 1. front view
  tl.to(rig, { rotY: 0.12, duration: 12, ease: 'none' }, 0)
  tl.to(q('[data-cue]'), { autoAlpha: 0, duration: 2 }, 1)
  hide('[data-stage="1"]', 9)

  // 2. eyelet: push in until the perforations are visible
  tl.to(rig, { dist: mobile ? 0.46 : 0.42, lookX: 0.03, lookY: 0.02, rotY: -0.42, shiftX: mobile ? 0 : 0.12, shiftY: mobile ? 0.1 : 0, float: 0.15, key: 0.95, glow: lamp(0.6), duration: 10 }, 11)
  tl.to(q('[data-scrim]'), { opacity: 1, duration: 5 }, 14)
  show('[data-stage="2"]', 18)
  tl.to(rig, { rotY: -0.22, lookX: 0.0, dist: '-=0.05', duration: 15, ease: 'none' }, 21)
  hide('[data-stage="2"]', 34)

  // 3. lycra: the weave changes, then the cloth is pulled and recovers
  tl.to(rig, { fabric: 1, duration: 5 }, 35)
  tl.to(rig, { dist: wide(1.1) * (mobile ? 0.8 : 1), lookX: 0, lookY: 0.02, rotY: -0.3, shiftX: mobile ? 0 : 0.25, shiftY: mobile ? 0.17 : 0, key: 0.8, rim: 1.5, glow: lamp(0.7), duration: 7 }, 35)
  show('[data-stage="3"]', 39)
  tl.to(rig, { stretch: 1, duration: 5, ease: 'power2.out' }, 42)
  tl.to(rig, { stretch: 0, duration: 3, ease: 'back.out(2.5)' }, 48)
  tl.to(rig, { stretch: 1, duration: 4, ease: 'power2.out' }, 51)
  tl.to(rig, { stretch: 0, duration: 3, ease: 'back.out(2.5)' }, 56)
  hide('[data-stage="3"]', 56)

  // 4. customisation: print, then logos, badges, name and number
  tl.to(rig, { dist: wide(2.05), lookX: 0, lookY: 0, shiftX: side, shiftY: up, rotY: -0.28, float: 0.5, key: 1, rim: 1, glow: lamp(0.55), warm: 0.08, wash: 0.2, fabric: 0, duration: 7 }, 57)
  tl.to(q('[data-scrim]'), { opacity: mobile ? 0 : 0.35, duration: 5 }, 58)
  show('[data-stage="4"]', 60)
  const items = q('[data-item]')
  const lit = (i: number, at: number) => tl.to(items[i], { color: '#ffffff', '--bar': 1, duration: 1.2 }, at)
  const print = (key: keyof Rig, at: number, duration = 3) => tl.to(rig, { [key]: 1, duration, ease: 'none' }, at)
  print('colour', 63, 4); lit(0, 64)
  print('graphic', 67, 4); lit(1, 68)
  print('logo', 71); lit(2, 71)
  print('sponsor', 73); lit(3, 73)
  print('frontNumber', 75)
  tl.to(rig, { rotY: -0.85, duration: 4 }, 73.5)
  print('badges', 76.5); lit(4, 76.5)
  tl.to(rig, { rotY: -Math.PI - 0.15, duration: 6 }, 79)
  print('name', 83); lit(5, 83)
  print('number', 85); lit(6, 85)
  hide('[data-stage="4"]', 91)

  // 5. final front-facing presentation
  tl.to(rig, { rotY: -Math.PI * 2, shiftX: 0, shiftY: mobile ? 0.08 : 0.03, dist: wide(2.25), float: 1, key: 1.15, rim: 1.4, duration: 7 }, 91)
  tl.to(rig, { glow: lamp(1), warm: 0.12, wash: 1, duration: 6 }, 93)
  tl.to(q('[data-scrim],[data-shade]'), { opacity: 0, duration: 4 }, 91)
  show('[data-stage="5"]', 95)
  tl.to({}, { duration: 5 }, 99)

  return () => {
    tl.scrollTrigger?.kill()
    tl.kill()
    gsap.set(q('[data-stage],[data-item],[data-scrim],[data-shade],[data-cue]'), { clearProps: 'all' })
  }
}
