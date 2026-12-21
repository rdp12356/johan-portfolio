const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
const on = (id, fn) => $('#' + id).addEventListener('click', fn)
function theme(light) {
  root.classList.toggle('light', light)
  $('#theme').textContent = light ? '☾' : '☼'
  try {
    localStorage.setItem('johan-portfolio-theme', light ? 'light' : 'dark')
  } catch {
    /* private mode */
  }
}
try {
  theme(localStorage.getItem('johan-portfolio-theme') === 'light')
} catch {
  theme(false)
}
let themeChanging = false
on('theme', (event) => {
  if (themeChanging) return
  const light = !root.classList.contains('light')
  if (!document.startViewTransition || root.classList.contains('motion-paused') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    theme(light)
    return
  }
  const rect = event.currentTarget.getBoundingClientRect()
  const x = event.detail ? event.clientX : rect.left + rect.width / 2
  const y = event.detail ? event.clientY : rect.top + rect.height / 2
  root.style.setProperty('--theme-x', x + 'px')
  root.style.setProperty('--theme-y', y + 'px')
  root.style.setProperty('--theme-radius', Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y)) + 'px')
  root.classList.add('theme-wipe')
  themeChanging = true
  const transition = document.startViewTransition(() => theme(light))
  const cleanup = () => {
    themeChanging = false
    root.classList.remove('theme-wipe')
    for(const name of ['--theme-x','--theme-y','--theme-radius']) root.style.removeProperty(name)
  }
  transition.ready.catch(() => {})
  transition.finished.then(cleanup, cleanup)
})
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
})
function tick() {
  $('time').textContent = clock.format(new Date()) + ' IST'
}
tick()
setInterval(tick, 15000)
const navItems = [...document.querySelectorAll('.links a')]
function progress() {
  const active =
    innerHeight + scrollY >= root.scrollHeight - 3
      ? $('#contact')
      : [...document.querySelectorAll('main section')]
          .reverse()
          .find((s) => s.getBoundingClientRect().top < innerHeight * 0.34)
  for (const link of navItems) {
    if (link.hash === '#' + active?.id)
      link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
  $('header progress').value =
    (100 * scrollY) / Math.max(1, root.scrollHeight - innerHeight)
}
let progressFrame = 0
function scheduleProgress() {
  if (progressFrame) return
  progressFrame = requestAnimationFrame(() => {
    progressFrame = 0
    progress()
  })
}
addEventListener('scroll', scheduleProgress, { passive: true })
new ResizeObserver(scheduleProgress).observe(document.body)

$('#interest').onchange = (e) =>
  ($('#path').textContent = [
    'Compare BCA and computer science. Try building a one-page expense tracker.',
    'Compare BBA and BCom. Try calculating the break-even point for a school stall.',
    'Compare statistics and data science. Try plotting monthly spending in Python.',
  ][e.target.selectedIndex])
let remaining = 300,
  deadline,
  interval
function updateTimer() {
  if (interval)
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
  $('#timer').textContent = remaining
    ? [Math.floor(remaining / 60), remaining % 60]
        .map((n) => String(n).padStart(2, '0'))
        .join(':')
    : 'Session complete'
  if (!remaining) stop()
}
function stop() {
  clearInterval(interval)
  interval = null
  $('#start').textContent = remaining ? 'Start' : 'Restart'
}
function reset() {
  remaining = Number($('#minutes').value) * 60
  stop()
  updateTimer()
}
on('reset', reset)
$('#minutes').onchange = reset
on('start', () => {
  if (interval) {
    updateTimer()
    stop()
    return
  }
  if (!remaining) reset()
  deadline = Date.now() + remaining * 1000
  interval = setInterval(updateTimer, 250)
  $('#start').textContent = 'Pause'
})
const dialog = $('dialog'),
  search = $('dialog input')
const links = {
  Home: 'home',
  Projects: 'projects',
  Zertainity: 'zertainity',
  AuraTune: 'auratune',
  About: 'about',
  Experience: 'experience',
  Solutions: 'services',
  Skills: 'skills',
  'GitHub repositories': 'github',
  Contact: 'contact',
}
function renderMenu() {
  const results = $('#results')
  results.replaceChildren()
  for (const [name, id] of Object.entries(links)) {
    if (
      !(name + ' ' + id)
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
    )
      continue
    const a = document.createElement('a')
    a.href = '#' + id
    a.textContent = name
    a.onclick = () => {
      dialog.close()
      if (['AuraTune', 'Zertainity'].includes(name))
        $('#' + id + ' details').open = true
    }
    results.append(a)
  }
  if (!results.childElementCount) results.textContent = 'No matching sections'
}
function openMenu() {
  search.value = ''
  renderMenu()
  dialog.showModal()
  search.focus()
}
on('menu', openMenu)
on('close', () => dialog.close())
search.oninput = renderMenu
dialog.addEventListener('keydown', (e) => {
  const items = [...dialog.querySelectorAll('#results a')]
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const current = items.indexOf(document.activeElement)
    const next =
      current < 0
        ? e.key === 'ArrowDown'
          ? 0
          : items.length - 1
        : (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) %
          items.length
    items[next]?.focus()
  } else if (e.key === 'Enter' && document.activeElement === search) {
    e.preventDefault()
    items[0]?.click()
  }
})
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  )
    dialog.close()
})
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (dialog.open) dialog.close()
    else openMenu()
  }
})
on('print', () => window.print())
on('copy', async () => {
  try {
    await navigator.clipboard.writeText($('#email').textContent)
    $('#copy').textContent = 'Copied'
  } catch {
    getSelection().selectAllChildren($('#email'))
    $('#copy').textContent = 'Select and copy'
  }
})
$('form').onsubmit = (e) => {
  e.preventDefault()
  const data = new FormData(e.currentTarget)
  location.href =
    $('#email').href +
    '?subject=' +
    encodeURIComponent('Portfolio enquiry from ' + data.get('name')) +
    '&body=' +
    encodeURIComponent(data.get('message') + '\n\n' + data.get('email'))
}
const query = $('#github input'),
  language = $('#language')
let repos = [],
  limit = 6
function display() {
  const matches = repos.filter(
    (r) =>
      (!language.value || r.language === language.value) &&
      r.name.toLowerCase().includes(query.value.trim().toLowerCase()),
  )
  $('#repos').replaceChildren()
  $('#status').textContent = matches.length + ' matching repositories'
  $('#more').hidden = matches.length <= limit
  for (const repo of matches.slice(0, limit)) {
    const a = document.createElement('a'),
      meta = document.createElement('span')
    a.href = 'https://github.com/rdp12356/' + encodeURIComponent(repo.name)
    a.textContent = repo.name
    meta.textContent =
      (repo.language || 'Other') + ' · ★ ' + repo.stargazers_count
    a.append(meta)
    $('#repos').append(a)
  }
}
query.oninput = language.onchange = () => {
  limit = 6
  display()
}
on('more', () => {
  limit += 6
  display()
})
async function load() {
  $('#retry').hidden = true
  $('#status').textContent = 'Loading public repositories…'
  try {
    const res = await fetch(
      'https://api.github.com/users/rdp12356/repos?per_page=100&sort=updated',
      { signal: AbortSignal.timeout(6500) },
    )
    if (!res.ok) throw Error()
    const data = await res.json()
    if (!Array.isArray(data) || data.some((r) => typeof r?.name !== 'string'))
      throw Error()
    repos = data
    $('#repo-count').textContent = repos.length
    const counts = new Map()
    for (const repo of repos)
      if (repo.language)
        counts.set(repo.language, (counts.get(repo.language) || 0) + 1)
    $('#lang-count').textContent = counts.size
    $('#star-count').textContent = repos.reduce(
      (n, r) => n + (Number(r.stargazers_count) || 0),
      0,
    )
    const chart = $('#language-chart')
    chart.replaceChildren()
    for (const [lang, count] of [...counts]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)) {
      const row = document.createElement('div'),
        label = document.createElement('span'),
        bar = document.createElement('progress')
      label.textContent = lang + ' · ' + count
      bar.value = count
      bar.max = repos.length
      bar.setAttribute('aria-label', lang + ' repositories')
      row.append(label, bar)
      chart.append(row)
    }
    for (const lang of [
      ...new Set(repos.map((r) => r.language).filter(Boolean)),
    ].sort())
      language.add(new Option(lang, lang))
    query.disabled = language.disabled = false
    display()
  } catch {
    $('#status').textContent =
      'GitHub is unavailable. You can still open my profile below.'
    $('#retry').hidden = false
  }
}
query.disabled = language.disabled = true
on('retry', load)
const observer = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) {
      observer.disconnect()
      load()
    }
  },
  { rootMargin: '500px' },
)
observer.observe($('#github'))

const sections = document.querySelectorAll('main section')
const visited = new Set()
const tracker = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visited.add(entry.target.id)
    }
    const level = 1 + Math.floor(visited.size / 2)
    $('#level').textContent = '⚡ LV ' + level
    $('#visited').textContent =
      visited.size * 100 +
      ' XP · ' +
      (visited.size === sections.length
        ? 'All sections explored'
        : visited.size + ' of ' + sections.length + ' sections explored')
  },
  { rootMargin: '-80px 0px -100px' },
)
sections.forEach((section) => tracker.observe(section))
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = '⌘ K'

on('level', openMenu)
const profile = $('#readout').innerHTML
const views = {
  whoami: profile,
  stack:
    '<code>web</code> React + TypeScript<br><code>data</code> Supabase<br><code>scripts</code> Python + n8n<br><code>cloud</code> Workers + Vercel',
  projects:
    '<a href="#zertainity">01 / Zertainity →</a><br>Career guidance<br><a href="#auratune">02 / AuraTune →</a><br>Focus sessions',
}
const tabs = document.querySelectorAll('.tabs button')
for (const tab of tabs)
  tab.onclick = () => {
    for (const item of tabs)
      item.setAttribute('aria-pressed', String(item === tab))
    const key = tab.textContent.trim()
    $('#command').textContent = key
    $('#readout').innerHTML = views[key]
  }
