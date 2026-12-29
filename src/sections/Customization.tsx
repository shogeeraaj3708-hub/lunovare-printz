import { useState } from 'react'
import { Button } from '../components/Button'
import { Reveal } from '../components/Reveal'
import { asset, messages, whatsapp } from '../data/site'

const colours = [
  { id: 'orange', label: 'Orange', hex: '#ff5a00' },
  { id: 'red', label: 'Red', hex: '#b3121d' },
  { id: 'blue', label: 'Blue', hex: '#1746b8' },
  { id: 'green', label: 'Green', hex: '#0b6b43' },
  { id: 'white', label: 'White', hex: '#efede8' },
]

function Caption({ title, text }: { title: string; text: string }) {
  return (
    <div className="p-6 sm:p-7">
      <h3 className="display-md">{title}</h3>
      <p className="mt-2 max-w-md leading-relaxed text-soft">{text}</p>
    </div>
  )
}

function Colours() {
  const [colour, setColour] = useState(colours[0])
  return (
    <article className="flex h-full flex-col bg-coal">
      <div className="relative flex-1">
        <img src={asset(`images/colour-${colour.id}.webp`)} alt={`Plain jersey in ${colour.label.toLowerCase()}`} width={900} height={900} loading="lazy" className="aspect-square h-full w-full object-cover" />
        <div role="group" aria-label="Try a jersey colour" className="absolute bottom-4 left-6 flex gap-1">
          {colours.map((c) => (
            <button key={c.id} type="button" aria-label={c.label} aria-pressed={c === colour} onClick={() => setColour(c)} className="group grid size-11 place-items-center">
              <span className={`size-8 border-2 border-ink outline-2 transition-[outline-color] ${c === colour ? 'outline-white' : 'outline-transparent group-hover:outline-white/50'}`} style={{ background: c.hex }} />
            </button>
          ))}
        </div>
      </div>
      <Caption title="Custom colours" text="Choose your own colour combinations." />
    </article>
  )
}

function Names() {
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const shownName = name || 'YOUR NAME'
  const field = 'min-h-12 w-full border border-[#6b6b6b] bg-ink px-4 text-base uppercase placeholder:text-soft focus:border-accent focus:outline-none'
  return (
    <article className="flex h-full flex-col bg-coal">
      <div className="relative flex-1 overflow-hidden" style={{ containerType: 'inline-size' }}>
        <img src={asset('images/back-blank.webp')} alt={`Jersey back printed with ${shownName} and number ${number || '10'}`} width={1100} height={1200} loading="lazy" className="aspect-[11/12] h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 text-center font-display leading-none text-[#ececec] uppercase">
          <span className="absolute inset-x-0 top-[25%]" style={{ fontSize: `${Math.min(7.4, 74 / Math.max(shownName.length, 1))}cqw` }}>{shownName}</span>
          <span className="absolute inset-x-0 top-[35%] text-[33cqw]">{number || '10'}</span>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_6rem] gap-3 px-6 pt-6 sm:px-7">
        <label className="text-sm text-soft">Try a name
          <input className={`${field} mt-2 text-white`} value={name} maxLength={12} placeholder="Your name" autoComplete="off" spellCheck={false} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="text-sm text-soft">Number
          <input className={`${field} mt-2 text-white`} value={number} maxLength={2} inputMode="numeric" placeholder="10" autoComplete="off" onChange={(e) => setNumber(e.target.value.replace(/\D/g, ''))} />
        </label>
      </div>
      <Caption title="Personalised names & numbers" text="Add individual player names and numbers." />
    </article>
  )
}

const Picture = ({ src, title, text, alt }: { src: string; title: string; text: string; alt: string }) => (
  <article className="group flex h-full flex-col bg-coal">
    <div className="flex-1 overflow-hidden">
      <img src={asset(src)} alt={alt} width={1400} height={1000} loading="lazy" className="aspect-[7/5] h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]" />
    </div>
    <Caption title={title} text={text} />
  </article>
)

export function Customization() {
  return (
    <section className="section-y">
      <div className="wrap">
        <Reveal className="grid items-end gap-6 lg:grid-cols-[1.6fr_1fr]">
          <h2 className="display-xl">Your design.<br />Your identity.<br /><span className="text-accent">Your rules.</span></h2>
          <p className="max-w-md text-lg leading-relaxed text-soft lg:pb-3">Why settle for ordinary when you can create something entirely yours?</p>
        </Reveal>
        <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-6"><Colours /></Reveal>
          <Reveal className="lg:col-span-6" delay={100}><Names /></Reveal>
          <Reveal className="lg:col-span-5"><Picture src="images/detail-badge.webp" alt="Close-up of a crest printed on an orange jersey" title="Custom logos & badges" text="Include team logos, sponsor logos and custom printed badges." /></Reveal>
          <Reveal className="lg:col-span-7" delay={100}><Picture src="images/detail-print.webp" alt="Close-up of all-over shard and halftone artwork on a jersey" title="Full sublimation printing" text="Bring graphics, patterns and artwork to life through vibrant all-over printing." /></Reveal>
          <Reveal className="lg:col-span-12">
            <article className="grid items-end gap-8 bg-accent p-6 text-ink sm:p-10 lg:grid-cols-[1fr_auto] lg:p-14">
              <div>
                <h3 className="display-lg">Free design assistance</h3>
                <p className="mt-3 max-w-lg text-lg font-medium">Our team can help create your artwork at no extra charge.</p>
              </div>
              <Button href={whatsapp(messages.design)} variant="dark">Let's design something unique</Button>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
