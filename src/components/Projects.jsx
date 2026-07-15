import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/content'

function ProjectVisual({ accent, index }) {
  return (
    <div className={`project-visual project-visual--${accent}`} aria-label="Project image placeholder">
      <div className="visual-orb" />
      <div className="device-frame">
        <div className="device-top"><i /><i /><i /></div>
        <div className="device-body">
          <span className="mini-label">LUCIAN / 0{index + 1}</span>
          <div className="mini-lines"><i /><i /><i /></div>
          <div className="mini-panel" />
        </div>
      </div>
      <span className="placeholder-note">Project visual placeholder</span>
    </div>
  )
}

export default function Projects() {
  return (
    <section className="section projects-section" id="projects">
      <div className="section-shell">
        <div className="section-heading">
          <div><p className="section-kicker">Selected work</p><h2>Ideas, made useful.</h2></div>
          <p>Digital products and experiments designed to make creative work feel simpler.</p>
        </div>
        <div className="projects-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.title}>
              <ProjectVisual accent={project.accent} index={index} />
              <div className="project-content">
                <p className="project-category">{project.category}</p>
                <h3>{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <div className="project-footer">
                  <ul>{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
                  <button className="round-link" aria-label={`View ${project.title} demo`} title="Demo coming soon"><ArrowUpRight size={19} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
