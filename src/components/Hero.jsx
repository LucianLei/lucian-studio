import { ArrowDown, Aperture, Bot, Code2, Play } from 'lucide-react'
import { disciplines } from '../data/content'

const icons = [Aperture, Play, Code2, Bot]

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-glow hero-glow--one" />
      <div className="hero-glow hero-glow--two" />
      <div className="hero-copy reveal">
        <p className="eyebrow"><span /> Personal Creative Technology Studio</p>
        <h1>Lucian<br /><span>Studio.</span></h1>
        <p className="hero-subtitle">Creating experiences through<br className="desktop-break" /> design, technology and creativity.</p>
      </div>

      <div className="discipline-grid reveal reveal--delay">
        {disciplines.map((item, index) => {
          const Icon = icons[index]
          return (
            <a className={`discipline-card discipline-card--${item.tone}`} href={item.href} key={item.label}>
              <span className="discipline-icon"><Icon size={21} strokeWidth={1.7} /></span>
              <span className="discipline-label">{item.short}</span>
              <span className="discipline-full">{item.label}</span>
              <span className="discipline-arrow">↗</span>
            </a>
          )
        })}
      </div>

      <a href="#about" className="scroll-cue" aria-label="Scroll to about">
        <span>Explore</span><ArrowDown size={15} />
      </a>
    </section>
  )
}
