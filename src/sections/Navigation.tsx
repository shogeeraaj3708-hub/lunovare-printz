import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { messages, nav, site, whatsapp } from '../data/site'
import { onAnchor } from '../hooks/scrollTo'

export function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 24)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section').forEach((el) => io.observe(el))
    return () => { removeEventListener('scroll', onScroll); io.disconnect() }
  }, [])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const main = document.querySelector('main')
    main?.setAttribute('inert', '')
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    const wide = matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && setOpen(false)
    addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.body.style.overflow = ''
      main?.removeAttribute('inert')
      removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled || open ? 'bg-ink' : 'bg-transparent'} ${scrolled && !open ? 'border-b border-line' : 'border-b border-transparent'}`}>
      <div className="wrap flex h-18 items-center justify-between gap-6">
        <a href="#home" onClick={onAnchor('home', () => setOpen(false))} className="font-display text-xl tracking-wide whitespace-nowrap">
          LUNOVARÉ <span className="text-accent">PRINTZ</span>
        </a>
        <nav aria-label="Main" className="hidden gap-8 lg:flex">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={onAnchor(n.id)} aria-current={active === n.id ? 'true' : undefined}
              className={`relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300 hover:text-white ${active === n.id ? 'text-white after:scale-x-100' : 'text-soft after:scale-x-0'}`}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="hidden lg:block"><Button href={whatsapp(messages.quote)} className="!min-h-11 !px-5 !py-2">Get a quotation</Button></div>
        <button ref={toggle} type="button" className="-mr-3 grid size-12 place-items-center lg:hidden" aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="wrap flex bg-ink h-[calc(100dvh-4.5rem)] flex-col justify-between overflow-y-auto pt-6 pb-8 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={onAnchor(n.id, () => {
                // the page must be scrollable again before we scroll it
                document.body.style.overflow = ''
                setOpen(false)
              })} className="border-b border-line py-4 font-display text-4xl uppercase">{n.label}</a>
            ))}
          </nav>
          <div className="pt-8">
            <Button href={whatsapp(messages.quote)} className="w-full">Get a quotation</Button>
            <p className="mt-4 text-sm text-soft">{site.tagline}</p>
          </div>
        </div>
      )}
    </header>
  )
}
