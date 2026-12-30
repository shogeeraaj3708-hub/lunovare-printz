import { Reveal } from '../components/Reveal'
import { materials } from '../data/content'
import { asset } from '../data/site'

export function Materials() {
  return (
    <section id="materials" className="section-y bg-coal">
      <div className="wrap">
        <Reveal><h2 className="display-xl max-w-5xl">The material makes the difference.</h2></Reveal>
        <div className="mt-14 grid gap-x-6 gap-y-16 lg:mt-20 lg:grid-cols-2">
          {materials.map((m, i) => (
            <Reveal key={m.name} delay={i * 120}>
              <article className="group">
                <div className="relative overflow-hidden">
                  <img src={asset(m.image)} alt={m.alt} width={1000} height={1000} loading="lazy" decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.07]" />
                  <h3 className="absolute bottom-3 left-5 font-display text-ink text-7xl leading-none sm:text-8xl xl:text-9xl">{m.name}</h3>
                </div>
                <p className="display-md mt-7 font-display text-accent uppercase">{m.role}</p>
                <p className="mt-3 max-w-xl leading-relaxed text-soft">{m.text}</p>
                <ul className="mt-7 grid grid-cols-2 gap-x-6 border-t border-line">
                  {m.points.map((p) => <li key={p} className="border-b border-line py-3.5 text-sm font-medium">{p}</li>)}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
