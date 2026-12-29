import { useEffect, useRef, type ReactNode } from 'react'

/** Fades content up once as it enters the viewport. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => {
      // also reveal anything already scrolled past, e.g. after an anchor jump
      if (e.isIntersecting || e.boundingClientRect.top < 0) {
        el.classList.add('is-in')
        io.disconnect()
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ '--d': `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  )
}
