import { useEffect, useState } from 'react'

export function useActiveSection(sectionIds) {
  const [active, setActive] = useState(sectionIds[0])
  useEffect(() => {
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean)
    let frame
    function update() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
        const current = bottom ? sections.at(-1) : sections.findLast(section =>
          section.getBoundingClientRect().top <= Math.max(96, window.innerHeight * 0.3))
        setActive(current?.id || sectionIds[0])
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sectionIds])
  return active
}
