import { createRoot } from 'react-dom/client'
import { Contact, Footer } from './sections/Contact'
import { Customization } from './sections/Customization'
import { Hero } from './sections/hero/Hero'
import { HowItWorks } from './sections/HowItWorks'
import { Materials } from './sections/Materials'
import { Navigation } from './sections/Navigation'
import { OurWork } from './sections/OurWork'
import { WhyUs } from './sections/WhyUs'
import './styles/index.css'

function App() {
  return (
    <>
      <a href="#how-it-works" className="sr-only z-60 bg-accent px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip the 3D introduction</a>
      <Navigation />
      <main>
        <Hero />
        <HowItWorks />
        <OurWork />
        <Materials />
        <Customization />
        <WhyUs />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
