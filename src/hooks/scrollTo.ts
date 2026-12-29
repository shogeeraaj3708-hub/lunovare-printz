import type { MouseEvent } from 'react'

/** Smooth in-page navigation that keeps plain #links working without JS. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  history.replaceState(null, '', id === 'home' ? location.pathname + location.search : `#${id}`)
}

export const onAnchor = (id: string, after?: () => void) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  after?.()
  scrollToId(id)
}
