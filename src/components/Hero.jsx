import TechMarquee from './TechMarquee'
function Hero() {
  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId)
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' })
    }
  }

  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden px-6 pb-32 pt-32 sm:px-8">
      <div className="hero-gradient" aria-hidden="true" />
      <div className="hero-noise" aria-hidden="true" />

      <div

        className="relative z-10 mx-auto w-full max-w-6xl"
      >
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-800 dark:text-cyan-300">
          Kochi, Kerala · India
        </p>

        <h1

          className="mt-5 max-w-4xl text-5xl font-black leading-tight text-slate-900 dark:text-white sm:text-6xl md:text-8xl tracking-tighter"
        >
          Johan Manoj
        </h1>

        <p

          className="mt-5 max-w-2xl text-lg font-bold text-slate-600 dark:text-slate-300 sm:text-2xl"
        >
          I build web apps and automate everyday tasks.
        </p>

        <p

          className="mt-8 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base"
        >
          I’m a Class 12 commerce student. I started Zertainity to help other students compare courses and careers while I figure out my own next step.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <button
            onClick={() => scrollToSection('projects')}
            className="glow-button hover-glow group rounded-full bg-slate-900 px-7 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-1 dark:bg-white dark:text-slate-900"
          >
            View Projects
          </button>
          <button
            onClick={() => scrollToSection('contact')}
            className="glow-button hover-glow rounded-full border border-slate-300 bg-white/70 px-7 py-3 text-sm font-semibold text-slate-900 backdrop-blur-sm transition-all hover:-translate-y-1 hover:bg-white dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            Contact Me
          </button>
        </div>

        {/* Status Indicator */}
        <div

          className="mt-16 flex items-center gap-3"
        >
          <div className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
          </div>
          <span className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Currently building <a className="underline underline-offset-4" href="#projects">Zertainity</a>
          </span>
        </div>
      </div>

      {/* Background Marquee */}
      <div className="absolute bottom-0 left-0 w-full opacity-80">
        <TechMarquee />
      </div>
    </section>
  )
}

export default Hero

