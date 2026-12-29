import { Reveal } from '../components/Reveal'
import { steps } from '../data/content'

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section-y bg-coal">
      <div className="wrap">
        <Reveal>
          <p className="font-semibold text-accent">How it works</p>
          <h2 className="display-xl mt-3">4 simple steps.</h2>
        </Reveal>
        <ol className="mt-14 grid border-t border-line sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text, extra }, i) => (
            <li key={title} className="group relative border-b border-line sm:odd:border-r lg:border-r lg:border-b-0 lg:last:border-r-0">
              <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
              <Reveal delay={i * 90} className="flex h-full flex-col py-9 sm:px-7 lg:py-10">
                <div className="flex items-start justify-between">
                  <span className="font-display text-8xl leading-none text-[#2e2e2e] transition-colors duration-500 group-hover:text-white lg:text-9xl">
                    <span className="sr-only">Step </span>0{i + 1}
                  </span>
                  <Icon aria-hidden size={30} strokeWidth={1.6} className="mt-1 text-accent transition-transform duration-500 group-hover:-translate-y-1" />
                </div>
                <h3 className="display-md mt-8 lg:mt-16 lg:min-h-[2.24em]">{title}</h3>
                <p className="mt-4 leading-relaxed text-soft">{text}</p>
                {extra && <p className="mt-3 text-sm leading-relaxed text-white">{extra}</p>}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
