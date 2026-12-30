import { ArrowDown } from 'lucide-react'
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import { hero } from '../../data/content'
import { asset, messages, whatsapp } from '../../data/site'
import { canRender3D, isLowPower } from '../../hooks/capability'
import { onAnchor } from '../../hooks/scrollTo'
import { useMedia } from '../../hooks/useMedia'
import { buildTimeline, createRig } from './timeline'

const JerseyScene = lazy(async () => {
  // warm the cache so the model downloads alongside the code, not after it
  fetch(asset('models/jersey.glb')).catch(() => {})
  const [scene] = await Promise.all([
    import('./JerseyScene'),
    // artwork is drawn with Anton, so the font has to be ready first
    document.fonts.load('40px Anton').catch(() => {}),
  ])
  return scene
})

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

const Lines = ({ lines }: { lines: string[] }) => lines.map((l) => <span key={l} className="block">{l}</span>)

const Intro = () => (
  <>
    <h1>
      <span className="mb-5 block font-sans text-sm font-semibold tracking-normal text-accent normal-case sm:text-base">Lunovaré Printz: {hero.eyebrow}</span>
      <span className="display-xl block"><Lines lines={hero.title} /></span>
    </h1>
    <p className="mt-5 max-w-md leading-relaxed text-soft sm:mt-6 sm:text-lg">{hero.text}</p>
    <div className="mt-7 flex flex-wrap gap-3 sm:mt-9">
      <Button href={whatsapp(messages.design)}>Start your design</Button>
      <Button href="#our-work" variant="outline" onClick={onAnchor('our-work')}>Explore our work</Button>
    </div>
  </>
)

const Fabric = ({ data }: { data: typeof hero.eyelet }) => (
  <>
    <p className="font-semibold text-accent">{data.eyebrow}</p>
    <h2 className="display-lg mt-3"><Lines lines={data.title} /></h2>
    <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80 sm:text-base">{data.text}</p>
    <ul className="mt-6 grid max-w-md grid-cols-2 gap-x-5 border-t border-white/20">
      {data.points.map((p) => <li key={p} className="border-b border-white/20 py-2.5 text-sm font-medium sm:py-3">{p}</li>)}
    </ul>
  </>
)

const Custom = ({ still = false }: { still?: boolean }) => (
  <>
    <h2 className="display-lg"><Lines lines={hero.custom.title} /></h2>
    <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-soft max-sm:hidden sm:text-base short:hidden">{hero.custom.text}</p>
    <ul className="mt-5 grid max-w-md grid-cols-2 gap-x-5 sm:mt-6">
      {hero.custom.points.map((p) => (
        <li key={p} data-item className={`relative py-2 pl-5 text-sm font-medium before:absolute before:top-1/2 before:left-0 before:h-2.5 before:w-2.5 before:-translate-y-1/2 before:border before:border-accent after:absolute after:top-1/2 after:left-0 after:h-2.5 after:w-2.5 after:-translate-y-1/2 after:scale-x-(--bar) after:bg-accent ${still ? 'text-white [--bar:1]' : 'text-[#8a8a8a] [--bar:0]'}`}>{p}</li>
      ))}
    </ul>
    <p className="mt-5 max-w-md text-sm leading-relaxed text-white">{hero.custom.note}</p>
    <Button href={whatsapp(messages.design)} className="mt-6">Create your custom jersey</Button>
  </>
)

/** Same story without scroll animation: reduced motion, no WebGL, or a failed 3D load. */
function StillHero() {
  const row = 'wrap grid items-center gap-8 py-14 lg:grid-cols-2 lg:gap-16 lg:py-24'
  const img = (src: string, alt: string, eager = false) => (
    <img src={asset(src)} alt={alt} width={1200} height={1200} loading={eager ? 'eager' : 'lazy'} className="aspect-square w-full object-cover" />
  )
  return (
    <section id="home">
      <div className={`${row} min-h-svh pt-28 lg:pt-28`}><div>{Intro()}</div>{img('images/hero-front.webp', 'Blank white jersey, front view', true)}</div>
      <div className={row}><div className="lg:order-2"><Fabric data={hero.eyelet} /></div>{img('images/fabric-eyelet.webp', 'Eyelet fabric close-up')}</div>
      <div className={row}><div><Fabric data={hero.lycra} /></div>{img('images/fabric-lycra.webp', 'Lycra fabric under tension')}</div>
      <div className={row}><div className="lg:order-2"><Custom still /></div>{img('images/hero-custom.webp', 'Fully customised orange and black jersey')}</div>
      <p className="wrap display-xl pb-24 text-center font-display uppercase">{hero.final}</p>
    </section>
  )
}

function ScrollHero({ onFail }: { onFail: () => void }) {
  const root = useRef<HTMLElement>(null)
  const rig = useMemo(createRig, [])
  const lowPower = useMemo(isLowPower, [])
  const [active, setActive] = useState(true)
  const [ready, setReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    const el = root.current!
    const mq = matchMedia('(max-width: 767px), (max-aspect-ratio: 1/1)')
    const squareMq = matchMedia('(max-aspect-ratio: 3/2)')
    let kill = buildTimeline(el, rig, mq.matches, squareMq.matches)
    const rebuild = () => { kill(); kill = buildTimeline(el, rig, mq.matches, squareMq.matches) }
    mq.addEventListener('change', rebuild)
    squareMq.addEventListener('change', rebuild)
    // stop rendering entirely once the hero is off screen
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    io.observe(el)
    return () => { mq.removeEventListener('change', rebuild); squareMq.removeEventListener('change', rebuild); kill(); io.disconnect() }
  }, [rig])

  // give up on 3D if it takes too long, but never swap the layout under someone who has scrolled
  useEffect(() => {
    if (ready) return
    let seconds = 0 // counted only while visible: background tabs do not render
    const id = setInterval(() => { if (!document.hidden && ++seconds >= 45 && scrollY < 80) onFail() }, 1000)
    return () => clearInterval(id)
  }, [ready, onFail])

  const panel = 'absolute inset-0 flex items-end pb-7 md:items-center md:pb-0 portrait:items-end portrait:pb-7 short-phone:bg-[linear-gradient(0deg,#0b0b0b_52%,transparent_74%)]'
  const hidden = `${panel} invisible opacity-0`
  return (
    <section id="home" ref={root} className="relative h-[760vh] md:h-[900vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_68%_48%,#242424,#0b0b0b)] portrait:bg-[radial-gradient(ellipse_90%_45%_at_50%_32%,#242424,#0b0b0b)]" />
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? '' : 'opacity-0'}`} role="img" aria-label="Interactive 3D jersey that rotates and becomes customised as you scroll">
          <SceneBoundary onError={onFail}>
            <Suspense fallback={null}>
              <JerseyScene rig={rig} active={active} lowPower={lowPower} ready={ready} onReady={onReady} onProgress={setProgress} onLost={onFail} />
            </Suspense>
          </SceneBoundary>
        </div>
        {/* keeps text readable over the lit set */}
        <div data-shade aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(11_11_11/0.9)_0%,rgb(11_11_11/0.62)_30%,transparent_56%)] portrait:bg-[linear-gradient(0deg,#0b0b0b_40%,rgb(11_11_11/0.55)_54%,transparent_68%)]" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ink from-20% to-transparent portrait:h-36 portrait:from-45%" />
        <div data-scrim aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#0b0b0b_8%,rgb(11_11_11/0.86)_34%,transparent_62%)] opacity-0 portrait:bg-[linear-gradient(0deg,#0b0b0b_38%,rgb(11_11_11/0.8)_52%,transparent_70%)]" />

        <div data-stage="1" className={panel}><div className="wrap">{Intro()}</div></div>
        <div data-stage="2" className={hidden}><div className="wrap"><Fabric data={hero.eyelet} /></div></div>
        <div data-stage="3" className={hidden}><div className="wrap"><Fabric data={hero.lycra} /></div></div>
        <div data-stage="4" className={hidden}><div className="wrap"><Custom /></div></div>
        <div data-stage="5" className="invisible absolute inset-x-0 bottom-0 bg-linear-to-t from-ink from-25% to-transparent pt-24 pb-[7svh] text-center opacity-0">
          <p className="wrap display-xl font-display uppercase">{hero.final}</p>
        </div>

        <div data-cue aria-hidden className="absolute right-[clamp(1.25rem,4vw,4rem)] bottom-8 hidden items-center gap-2 text-sm text-soft md:flex portrait:hidden">
          Scroll to build your jersey <ArrowDown size={16} className="text-accent" />
        </div>

        {/* loads where the jersey will appear, so the headline and buttons work immediately */}
        <div role="status" className={`pointer-events-none absolute top-1/2 left-[70%] w-44 -translate-x-1/2 transition-[opacity,visibility] duration-500 portrait:top-[30%] portrait:left-1/2 ${ready ? 'invisible opacity-0' : ''}`}>
          <p className="text-center text-sm text-soft">Loading 3D jersey</p>
          <div className="mt-3 h-0.5 overflow-hidden bg-line"><div className="h-full origin-left animate-pulse bg-accent transition-transform duration-500" style={{ transform: `scaleX(${Math.max(0.15, progress / 100)})` }} /></div>
        </div>
      </div>
    </section>
  )
}

export function Hero() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  // phones held sideways have no room for the pinned layout
  const tooShort = useMedia('(max-height: 480px)')
  const [failed, setFailed] = useState(() => !canRender3D())
  const onFail = useCallback(() => setFailed(true), [])
  return reduced || tooShort || failed ? <StillHero /> : <ScrollHero onFail={onFail} />
}
