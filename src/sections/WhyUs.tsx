import { Reveal } from '../components/Reveal'
import { reasons } from '../data/content'

export function WhyUs() {
  return (
    <section className="section-y bg-coal">
      <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-32 lg:self-start"><h2 className="display-lg">More than just custom printing.</h2></Reveal>
        <ul className="border-t border-line">
          {reasons.map(({ icon: Icon, title, text }) => (
            <li key={title} className="group border-b border-line">
              <Reveal className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 py-7 sm:grid-cols-[auto_1fr_1fr] sm:items-center sm:gap-x-8">
                <Icon aria-hidden size={28} strokeWidth={1.5} className="text-accent transition-transform duration-500 group-hover:scale-110" />
                <h3 className="text-2xl leading-tight transition-transform duration-500 ease-out group-hover:translate-x-1.5">{title}</h3>
                <p className="col-start-2 leading-relaxed text-soft sm:col-start-3">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
