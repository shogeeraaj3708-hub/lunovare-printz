import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Work } from '../data/gallery'
import { asset } from '../data/site'

interface Props {
  items: Work[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}

export function Lightbox({ items, index, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const startX = useRef<number | null>(null)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const item = items[index]
  const go = (d: number) => {
    setZoom(false)
    onIndex((index + d + items.length) % items.length)
  }

  useEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement as HTMLElement | null
    dialog.showModal() // native focus trap
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      dialog.close()
      opener?.focus({ preventScroll: true })
    }
  }, [])

  const track = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }
  const btn = 'grid size-12 place-items-center border border-white/25 transition-colors hover:border-accent hover:bg-accent hover:text-ink'

  return (
    <dialog
      ref={ref} className="lightbox" aria-label={`${item.title}, image ${index + 1} of ${items.length}`}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
    >
      <div className="flex h-full flex-col p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-soft tabular-nums">{index + 1} / {items.length}</p>
          <div className="flex gap-2">
            <button type="button" className={btn} aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => { setOrigin('50% 50%'); setZoom(!zoom) }}>
              {zoom ? <ZoomOut aria-hidden size={20} /> : <ZoomIn aria-hidden size={20} />}
            </button>
            <button type="button" className={btn} aria-label="Close" onClick={onClose}><X aria-hidden size={20} /></button>
          </div>
        </div>
        <div
          className="grid min-h-0 flex-1 touch-none grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden py-4"
          onPointerDown={(e) => { startX.current = e.clientX }}
          onPointerMove={(e) => zoom && track(e)}
          onPointerUp={(e) => {
            const dx = e.clientX - (startX.current ?? e.clientX)
            startX.current = null
            if (!zoom && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
            else if (Math.abs(dx) < 6) { track(e); setZoom(!zoom) }
          }}
        >
          <img
            src={asset(item.src)} alt={item.alt} width={item.width} height={item.height} draggable={false}
            className={`max-h-full min-h-0 w-auto max-w-full object-contain transition-transform duration-500 select-none ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
            style={{ transform: zoom ? 'scale(2.2)' : 'none', transformOrigin: origin }}
          />
        </div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-2xl uppercase">{item.title}</p>
            <p className="mt-1 text-sm text-soft">{item.category}{item.concept && ' · Concept render'}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className={btn} aria-label="Previous image" onClick={() => go(-1)}><ChevronLeft aria-hidden /></button>
            <button type="button" className={btn} aria-label="Next image" onClick={() => go(1)}><ChevronRight aria-hidden /></button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
