import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Lightbox } from '../components/Lightbox'
import { Reveal } from '../components/Reveal'
import { categories, works, type Category } from '../data/gallery'
import { asset } from '../data/site'

export function OurWork() {
  const [filter, setFilter] = useState<Category>('All Works')
  const [open, setOpen] = useState<number | null>(null)
  const shown = filter === 'All Works' ? works : works.filter((w) => w.category === filter)

  return (
    <section id="our-work" className="section-y">
      <div className="wrap">
        <Reveal className="grid items-end gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <p className="font-semibold text-accent">Our creations</p>
            <h2 className="display-xl mt-3">Designs brought to life.</h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-soft lg:pb-3">
            Every design tells a story. Explore some of the custom creations we've produced for teams, organisations and individuals.
          </p>
        </Reveal>

        <div role="group" aria-label="Filter works by category" className="-mx-5 mt-12 flex gap-x-7 overflow-x-auto overflow-y-hidden border-b [scrollbar-width:none] border-line px-5 sm:mx-0 sm:px-0">
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
              className={`shrink-0 border-b-2 py-4 text-sm font-semibold transition-colors ${filter === c ? 'border-accent text-white' : 'border-transparent text-soft hover:text-white'}`}>
              {c}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">{shown.length} designs shown</p>

        <div key={filter} className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {shown.map((w, i) => (
            <Reveal key={w.src} delay={(i % 3) * 80} className="mb-5 break-inside-avoid">
              <button type="button" onClick={() => setOpen(i)} aria-label={`View ${w.title}: ${w.alt}`} className="group relative block w-full overflow-hidden bg-coal text-left">
                <span className="block overflow-hidden">
                  <img src={asset(w.src)} alt="" width={w.width} height={w.height} loading="lazy" decoding="async"
                    className="h-auto w-full transition-transform duration-1000 ease-out group-hover:scale-[1.05]" />
                </span>
                {/* below the photo, so nobody's jersey is covered */}
                <span className="flex items-center justify-between gap-4 p-5">
                  <span>
                    <span className="block font-display text-2xl uppercase">{w.title}</span>
                    <span className="mt-1 block text-sm text-soft">{w.category}{w.concept && ' · Concept render'}</span>
                  </span>
                  <span className="grid size-11 shrink-0 place-items-center border border-white/30 transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                    <Plus aria-hidden size={20} />
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        {shown.some((w) => w.concept) && <p className="mt-4 text-sm text-soft">Images marked "Concept render" are design samples, not customer orders.</p>}
      </div>
      {open !== null && <Lightbox items={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  )
}
