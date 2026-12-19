import { useMemo } from 'react'
import About from './components/About'
import Contact from './components/Contact'
import Experience from './components/Experience'
import Footer from './components/Footer'
import GamificationHud from './components/GamificationHud'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Projects from './components/Projects'
import Skills from './components/Skills'
import GitHubActivity from './components/GitHubActivity'
import Services from './components/Services'
import { navLinks } from './data/content'
import { useActiveSection } from './hooks/useActiveSection'
import { useGamification } from './hooks/useGamification'
import { useTheme } from './hooks/useTheme'

function App() {
  const { theme, toggleTheme } = useTheme()
  const sectionIds = useMemo(() => navLinks.map((link) => link.id), [])
  const activeSection = useActiveSection(sectionIds)
  const game = useGamification()

  return (
    <div className="min-h-screen text-slate-900 transition-colors duration-500 dark:text-slate-100">
      <Navbar activeSection={activeSection} theme={theme} onToggleTheme={toggleTheme} />
      <GamificationHud game={game} />

      <main>
        <Hero />
        <About />
        <Services />
        <Skills />
        <GitHubActivity />
        <Projects />
        <Experience />
        <Contact />
      </main>

      <Footer />
    </div>
  )
}

export default App
