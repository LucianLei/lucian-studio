import { useEffect, useState } from 'react'
import NavBar from './components/NavBar'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import Photography from './components/Photography'
import Footer from './components/Footer'

function getInitialTheme() {
  const saved = localStorage.getItem('lucian-theme')
  if (saved) return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('lucian-theme', theme)
  }, [theme])

  return (
    <>
      <NavBar theme={theme} onThemeChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <main>
        <Hero />
        <About />
        <Projects />
        <Photography />
      </main>
      <Footer />
    </>
  )
}
