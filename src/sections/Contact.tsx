import { Button } from '../components/Button'
import { Reveal } from '../components/Reveal'
import { asset, messages, nav, site, whatsapp } from '../data/site'
import { onAnchor } from '../hooks/scrollTo'

export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden">
      <img src={asset('images/detail-print.webp')} alt="" width={1400} height={1000} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-ink/45" />
      <div className="wrap relative py-28 text-center sm:py-40 lg:py-52">
        <Reveal className="flex flex-col items-center">
          <h2 className="display-xl max-w-6xl">Ready to bring your design to life?</h2>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/85">
            Whether you're creating jerseys for your team, organisation or next big event, let's make something unforgettable.
          </p>
          <Button href={whatsapp(messages.consultation)} className="mt-10 !min-h-14 !px-9">Get your free consultation</Button>
          <p className="mt-6 text-white/85">
            Have questions? <a href={whatsapp(messages.quote)} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Talk to us directly on WhatsApp.</a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  const link = 'inline-block py-1.5 text-soft transition-colors hover:text-white'
  return (
    <footer className="border-t border-line bg-ink">
      <div className="wrap grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] lg:py-20">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-4xl sm:text-5xl">LUNOVARÉ <span className="text-accent">PRINTZ</span></p>
          <p className="mt-4 text-soft">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <p className="mb-3 font-semibold">Navigation</p>
          <ul>{nav.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={onAnchor(n.id)} className={link}>{n.label}</a></li>)}</ul>
        </nav>
        <div>
          <p className="mb-3 font-semibold">Contact</p>
          <ul>
            <li><a href={whatsapp(messages.quote)} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp</a></li>
            {site.socials.map((s) => (
              <li key={s.label}>
                {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a> : <span className="inline-block py-1.5 text-[#8a8a8a]">{s.label} (coming soon)</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap border-t border-line py-6 text-sm text-soft">© 2026 Lunovaré Printz. All Rights Reserved.</div>
    </footer>
  )
}
