import { capabilities } from '../data/content'

export default function About() {
  return (
    <section className="section about-section" id="about">
      <div className="section-shell">
        <p className="section-kicker">About</p>
        <div className="about-lead">
          <h2>Curiosity is<br />the starting point.</h2>
          <p>Lucian is a creative technologist exploring the intersection of <strong>design, technology</strong> and <strong>human experience.</strong></p>
        </div>
        <div className="capability-grid">
          {capabilities.map((item) => (
            <article className="capability-card" key={item.number}>
              <span>{item.number}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
