import { defaultProjects } from '../data/content'
import SectionTitle from './SectionTitle'

export default function Projects() {
  return <section id="projects" className="px-6 py-24">
    <SectionTitle eyebrow="Projects" title="Selected work" />
    <div className="mx-auto max-w-5xl grid gap-6 md:grid-cols-2">
      {defaultProjects.map(project => {
        const education = project.id === 'zertainity'
        return <article key={project.id} className="glass-card overflow-hidden flex flex-col">
          <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={'Open ' + project.title}
            className={'grid place-content-center aspect-video text-white text-center ' +
              (education ? 'bg-gradient-to-br from-teal-900 to-slate-950' : 'bg-gradient-to-tr from-indigo-950 to-purple-800')}>
            <svg viewBox="0 0 240 80" className="w-48 mx-auto mb-3" aria-hidden="true">
              {education ? <g stroke="#8fffe4" fill="none" strokeWidth="2">
                { [10,40,70].map(y => <path key={y} d={`M30 40 C120 40 120 ${y} 204 ${y} m6 0 a5 5 0 1 1 0 .1`}/>)}
                <circle cx="25" cy="40" r="5"/>
              </g> : Array.from({length:39},(_,i) => {
                const h = 4 + 30*Math.abs(Math.sin(i*.39)*Math.sin(i*.166))
                return <path key={i} stroke="#edccff" strokeWidth="3" strokeLinecap="round" d={`M${6+i*6} ${40-h}v${2*h}`}/>
              })}
            </svg>
            <h3 className="text-3xl font-bold tracking-tight">{project.title}</h3>
          </a>
          <div className="p-6 flex flex-col flex-1">
            <p className="mb-5">{project.description}</p>
            <details className="mb-5">
              <summary className="cursor-pointer font-semibold">Inside {project.title}</summary>
              <p className="mt-3">{education ? 'Start with your marks and interests, then compare the suggested streams, courses and colleges.' : 'Explore listening modes for studying, taking a break or winding down. Use headphones for the stereo effect.'}</p>
            </details>
            <div className="mt-auto flex flex-wrap gap-6 font-semibold">
              <a href={project.liveUrl} target="_blank" rel="noreferrer">Open {project.title}</a>
              <a href={project.githubUrl} target="_blank" rel="noreferrer">Source</a>
            </div>
          </div>
        </article>
      })}
    </div>
  </section>
}
