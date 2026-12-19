import { motion as Motion } from 'framer-motion'
import { FiArrowUpRight } from 'react-icons/fi'
import { timeline } from '../data/content'
import SectionTitle from './SectionTitle'
import TiltCard from './TiltCard'

function Experience() {
  const timelineItems = timeline

  return (
    <section id="experience" className="px-6 py-24 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionTitle
          eyebrow="Experience"
          title="Achievements and Milestones"
          description="A timeline of key student wins, projects, and builder moments."
        />

        <div className="relative ml-2 space-y-8 border-l border-slate-300/80 pl-8 dark:border-white/15">
          {timelineItems.map((item, index) => (
            <TiltCard key={`${item.year}-${item.title}`} className="futuristic-card hover-glow">
              <Motion.article
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative glass-card p-5"
              >
              <span className="absolute -left-[41px] top-7 h-4 w-4 rounded-full border border-cyan-400/70 bg-white dark:border-cyan-300/60 dark:bg-slate-900" />
              <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">{item.year}</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.details}</p>
              {item.githubUrl ? (
                <a
                  href={item.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="glow-button hover-glow mt-4 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:-translate-y-1 hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  View Repo <FiArrowUpRight />
                </a>
              ) : null}
              </Motion.article>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Experience

