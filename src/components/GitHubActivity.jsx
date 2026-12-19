import { useState } from 'react'
import { useGitHubData } from '../hooks/useGitHubData'
import SectionTitle from './SectionTitle'

export default function GitHubActivity() {
  const [attempt, retry] = useState(0)
  const [language, filter] = useState('')
  const { repos, languages, topics, loading, error } = useGitHubData('rdp12356', attempt)
  const matches = repos.filter(repo => !language || repo.language === language)
  return <section id="github" className="max-w-5xl mx-auto px-6 py-24">
    <SectionTitle eyebrow="GitHub" title="Public repositories" description="Browse up to 100 recently updated repositories by primary language."/>
    {loading ? <p role="status">Loading repositories…</p> : error ?
      <p role="status">GitHub is unavailable. <button className="underline" onClick={() => retry(attempt+1)}>Try again</button></p> :
      <>
        <div className="flex flex-wrap gap-2 mb-6">
          {['', ...Object.keys(languages)].map(lang => <button key={lang} onClick={() => filter(lang)}
            aria-pressed={lang === language} className="rounded-xl border p-3 text-sm aria-pressed:bg-teal-800 aria-pressed:text-white">
            {lang || 'All'} · {lang ? languages[lang] : repos.length}
          </button>)}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {matches.slice(0,6).map(repo => <a key={repo.id} className="glass-card p-5 min-w-0 hover:underline break-words"
            href={'https://github.com/rdp12356/'+encodeURIComponent(repo.name)} target="_blank" rel="noreferrer">
            <strong>{repo.name}</strong>
            <p className="text-sm mt-2">{repo.language || 'Other'} · ★ {repo.stargazers_count} · {repo.forks_count} forks</p>
          </a>)}
        </div>
        <p className="mt-5 text-sm break-words">{topics.slice(0,8).map(topic => '#'+topic).join('  ')}</p>
      </>}
    <a className="inline-block underline mt-6" href="https://github.com/rdp12356">View all repositories and contributions</a>
  </section>
}
