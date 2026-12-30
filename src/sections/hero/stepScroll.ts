import gsap from 'gsap'

interface Options {
  /** Page scroll positions where each scene rests, first to last. */
  stops: () => number[]
  /** Seconds each scene takes, one per gap between stops. */
  durations: number[]
}

const FRESH_GAP = 140 // ms of silence that separates two wheel gestures
const SWIPE = 24 // px a finger must travel to count as a swipe

/**
 * One gesture plays one whole scene. The page scroll position stays the single
 * source of truth, so the scrollbar, anchor links and Home/End keep working,
 * and normal scrolling takes over beyond the first and last scene.
 */
export function createStepScroll({ stops, durations }: Options) {
  let tween: gsap.core.Tween | null = null
  let direction = 1
  let queued = false

  const blocked = () => document.body.style.overflow === 'hidden' // menu or lightbox open
  const inside = () => { const s = stops(); return scrollY < s[s.length - 1] - 2 }
  const atEnd = () => Math.abs(scrollY - stops().at(-1)!) <= 2

  /** Index of the next resting place in a direction, or -1 when there is none. */
  const nextStop = (dir: number) => {
    const s = stops()
    return dir > 0 ? s.findIndex((p) => p > scrollY + 2) : s.findLastIndex((p) => p < scrollY - 2)
  }
  const stopTween = () => { tween?.kill(); tween = null; queued = false }

  function play(dir: number) {
    const i = nextStop(dir)
    if (i < 0) return
    const s = stops(), from = scrollY, to = s[i]
    const seg = dir > 0 ? Math.max(0, i - 1) : i
    const share = Math.min(1, Math.abs(to - from) / Math.max(1, Math.abs(s[seg + 1] - s[seg])))
    const pos = { y: from }
    direction = dir
    tween = gsap.to(pos, {
      y: to,
      // scenes carry their own easing; played backwards they need a brisk start
      duration: Math.max(0.35, durations[seg] * share * (dir > 0 ? 1 : 0.7)),
      ease: dir > 0 ? 'none' : 'power2.out',
      onUpdate: () => scrollTo(0, pos.y),
      onComplete: () => {
        tween = null
        if (queued) { queued = false; play(dir) }
      },
    })
  }

  /** A deliberate new gesture. Mid-scene it hurries things along instead of being ignored. */
  function gesture(dir: number) {
    if (!tween) return play(dir)
    if (dir !== direction) { stopTween(); return play(dir) }
    tween.timeScale(2)
    if (tween.progress() > 0.45) queued = true
  }

  /* ---- mouse wheel and trackpad ---- */
  let lastTime = 0, lastSize = 0, release = false
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || blocked() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
    const dir = Math.sign(e.deltaY)
    const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1)
    const quiet = e.timeStamp - lastTime > FRESH_GAP
    // momentum only ever fades; a steady or growing push while idle is the visitor's own
    const pushing = !tween && size >= 50 && size >= lastSize
    const fresh = quiet || pushing
    lastTime = e.timeStamp
    lastSize = size
    if (quiet) release = false

    const ours = inside() || (atEnd() && (dir < 0 || !!tween))
    if (!ours) {
      // resting on the last scene: a new gesture continues down the page, leftover momentum does not
      if (atEnd() && dir > 0 && !release) {
        if (fresh) release = true
        else e.preventDefault()
      }
      return
    }
    if (dir < 0 && scrollY <= 2 && !tween) return
    e.preventDefault()
    if (fresh) gesture(dir)
  }

  /* ---- touch ---- */
  let startY = 0, touching = false, mode: 'idle' | 'step' | 'native' = 'idle'
  const onTouchStart = (e: TouchEvent) => {
    touching = true
    startY = e.touches[0].clientY
    mode = e.touches.length > 1 || blocked() ? 'native' : 'idle'
  }
  const onTouchMove = (e: TouchEvent) => {
    if (mode === 'native') return
    if (e.touches.length > 1) { mode = 'native'; return }
    const moved = startY - e.touches[0].clientY
    if (mode === 'idle') {
      if (!moved) return
      const dir = Math.sign(moved)
      const ours = inside() ? !(dir < 0 && scrollY <= 2 && !tween) : atEnd() && (dir < 0 || !!tween)
      if (!ours) { mode = 'native'; return }
    }
    if (e.cancelable) e.preventDefault()
    if (mode === 'idle' && Math.abs(moved) > SWIPE) {
      mode = 'step'
      gesture(Math.sign(moved))
    }
  }
  const onTouchEnd = (e: TouchEvent) => { touching = e.touches.length > 0; settleSoon() }

  /* ---- keyboard ---- */
  const onKey = (e: KeyboardEvent) => {
    if (blocked() || e.altKey || e.ctrlKey || e.metaKey) return
    const el = e.target as HTMLElement
    if (el.closest('input, textarea, select, [contenteditable]')) return
    const space = e.key === ' ' && !el.closest('a, button')
    const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey) ? 1
      : e.key === 'ArrowUp' || e.key === 'PageUp' || (space && e.shiftKey) ? -1 : 0
    if (!dir || !(inside() || (atEnd() && dir < 0)) || (dir < 0 && scrollY <= 2)) return
    e.preventDefault()
    if (!e.repeat || !tween) gesture(dir)
  }

  /* ---- never rest halfway through a scene (scrollbar drags, momentum from below) ---- */
  let timer = 0, previous = scrollY, heading = 1
  const settleSoon = () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      if (tween || touching || blocked() || !inside() || stops().some((p) => Math.abs(p - scrollY) <= 2)) return
      play(heading)
    }, 180)
  }
  const onScroll = () => {
    if (scrollY !== previous) heading = scrollY > previous ? 1 : -1
    previous = scrollY
    if (!tween) settleSoon()
  }
  // in-page links take over from a running scene
  const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a[href^="#"]')) stopTween() }

  addEventListener('wheel', onWheel, { passive: false })
  addEventListener('touchstart', onTouchStart, { passive: true })
  addEventListener('touchmove', onTouchMove, { passive: false })
  addEventListener('touchend', onTouchEnd, { passive: true })
  addEventListener('touchcancel', onTouchEnd, { passive: true })
  addEventListener('keydown', onKey)
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('click', onClick, true)
  return () => {
    stopTween()
    clearTimeout(timer)
    removeEventListener('wheel', onWheel)
    removeEventListener('touchstart', onTouchStart)
    removeEventListener('touchmove', onTouchMove)
    removeEventListener('touchend', onTouchEnd)
    removeEventListener('touchcancel', onTouchEnd)
    removeEventListener('keydown', onKey)
    removeEventListener('scroll', onScroll)
    removeEventListener('click', onClick, true)
  }
}
