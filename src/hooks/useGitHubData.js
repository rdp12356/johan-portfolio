import { useEffect, useState } from 'react'

const initial = { repos: [], languages: {}, topics: [], loading: true }
export function useGitHubData(username, attempt) {
  const [data, setData] = useState(initial)
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    async function load() {
      setData(initial)
      const timer = setTimeout(() => controller.abort(), 6000)
      try {
        const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, { signal: controller.signal })
        if (!response.ok) throw Error('GitHub unavailable')
        const repos = await response.json()
        if (!Array.isArray(repos) || !repos.length || repos.some(r => !r?.name)) throw Error('Invalid data')
        const languages = Object.create(null)
        for (const { language } of repos) {
          if (language) languages[language] = (languages[language] || 0) + 1
        }
        const topics = [...new Set(repos.flatMap(r => r.topics || []))]
        if (active) setData({ repos, languages, topics, loading: false })
      } catch {
        if (active) setData({ ...initial, loading: false, error: true })
      } finally {
        clearTimeout(timer)
      }
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        load()
      }
    }, { rootMargin: '600px' })
    observer.observe(document.getElementById('github'))
    return () => {
      active = false
      observer.disconnect()
      controller.abort()
    }
  }, [username, attempt])
  return data
}
