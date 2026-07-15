import { ArrowUpRight } from 'lucide-react'

export default function Footer() {
  return (
    <footer id="contact">
      <div className="section-shell footer-shell">
        <p className="section-kicker">Have an idea?</p>
        <a className="footer-cta" href="https://github.com/LucianLei" target="_blank" rel="noreferrer"><span className="footer-cta-copy">Let's make<br />something <em>together.</em></span><ArrowUpRight /></a>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Lucian Studio</p>
          <div><span title="Add your email address before publishing">Email · add address</span><a href="https://github.com/LucianLei" target="_blank" rel="noreferrer">GitHub</a><a href="#top">Back to top ↑</a></div>
        </div>
      </div>
    </footer>
  )
}
