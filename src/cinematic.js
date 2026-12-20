// Original procedural aurora. Rendering is capped and stops off-screen.
const canvas = document.querySelector('#aurora')
const motion = document.querySelector('#motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = reduced.matches,
  visible = true,
  frame = 0,
  elapsed = 0,
  previous = 0
try {
  if (localStorage.getItem('portfolio-motion') === 'paused') paused = true
} catch {
  /* Optional preference */
}
let render = () => {}
try {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
  })
  if (gl) {
    const shader = (type, source) => {
      const sh = gl.createShader(type)
      gl.shaderSource(sh, source)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw new Error('Shader unavailable')
      return sh
    }
    const program = gl.createProgram()
    gl.attachShader(
      program,
      shader(
        gl.VERTEX_SHADER,
        'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}',
      ),
    )
    gl.attachShader(
      program,
      shader(
        gl.FRAGMENT_SHADER,
        `
      precision mediump float;
      uniform vec2 dims;
      uniform float time;
      void main(){
        vec2 uv=gl_FragCoord.xy/dims;
        vec2 p=uv-vec2(.72,.49);
        p.x*=dims.x/dims.y;
        float r=length(p);
        float phase=atan(p.y,p.x);
        float warp=sin(phase*2.0+time*.21+r*7.0)*.15;
        float band=exp(-pow((r-.46-warp)*11.0,2.0));
        float band2=exp(-pow((r-.71+.13*cos(phase*2.0-time*.17))*9.0,2.0));
        float flow=.55+.45*sin(phase*2.0+r*7.0+time*.3);
        vec3 col=vec3(.025,.075,.19)*exp(-r*1.6)
          + band*mix(vec3(.035,.16,.42),vec3(.14,.49,.57),flow)
          + band2*vec3(.18,.12,.36)*(.45+.55*flow);
        // Two fields of drifting pinpoints, rendered in the existing shader pass.
        for(int i=0;i<2;i++){
          float layer=float(i);
          vec2 q=p*(11.0+layer*7.0)+vec2(time*.09,time*(.05+layer*.08));
          vec2 cell=floor(q);
          float seed=fract(sin(dot(mod(cell,64.0),vec2(12.31,37.1)))*435.7);
          vec2 offset=.2+.6*vec2(seed,fract(seed*17.7));
          float spark=1.0-smoothstep(.008,.065,length(fract(q)-offset));
          col+=vec3(.65,.8,1.)*spark*step(.68,seed)*(.58+.42*sin(time*1.7+seed*84.));
        }
        gl_FragColor=vec4(col,1.0);
      }`,
      ),
    )
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error('Shader unavailable')
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    )
    const pos = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
    const dims = gl.getUniformLocation(program, 'dims'),
      time = gl.getUniformLocation(program, 'time')
    render = () => {
      const scale = Math.min(0.52, 740 / Math.max(canvas.clientWidth, 1))
      const w = Math.max(1, Math.round(canvas.clientWidth * scale)),
        h = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
      gl.uniform2f(dims, w, h)
      gl.uniform1f(time, elapsed)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      paused = true
      render = () => {}
      sync()
    })
  }
} catch {
  /* Static CSS fallback remains available. */
}
function loop(now) {
  if (paused || !visible || document.hidden) {
    frame = 0
    return
  }
  if (now - previous >= 45) {
    elapsed += Math.min((now - previous) / 1000, 0.1)
    previous = now
    render()
  }
  frame = requestAnimationFrame(loop)
}
function sync() {
  cancelAnimationFrame(frame)
  frame = 0
  document.documentElement.classList.toggle('motion-paused', paused)
  motion.setAttribute('aria-pressed', String(paused))
  motion.textContent = paused ? 'Enable motion' : 'Pause motion'
  if (visible && !document.hidden) {
    render()
    if (!paused) {
      previous = performance.now()
      frame = requestAnimationFrame(loop)
    }
  }
}
motion.addEventListener('click', () => {
  paused = !paused
  sync()
})
reduced.addEventListener('change', () => {
  paused = reduced.matches
  sync()
})
document.addEventListener('visibilitychange', sync)
new IntersectionObserver((entries) => {
  visible = entries[0].isIntersecting
  canvas.closest(".hero").classList.toggle("in-view-art",visible)
  sync()
}).observe(canvas)
new ResizeObserver(() => {
  if (visible) render()
}).observe(canvas)
sync()
// Motion is optional and does not hide content when JS is unavailable.
const hero = document.querySelector('#home')
const image = document.querySelector('#hero-image')
const sections = document.querySelectorAll(
  'main section:not(#home), .project-stage, .tech-rail',
)
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.isIntersecting)
      if (entry.isIntersecting && !entry.target.classList.contains('entered')) {
        entry.target.classList.add('entered')
        entry.target.querySelector('.display')?.classList.add('reveal')
      }
    }
  },
  { rootMargin: '0px 0px 100px 0px', threshold: 0.06 },
)
sections.forEach((el) => reveal.observe(el))
document.documentElement.classList.add('motion-ready')
const sculpture = hero.querySelector('.sculpture-layer')
const stages = [...document.querySelectorAll('.project-stage')]
const clear = (el, ...props) =>
  props.forEach((prop) => el.style.removeProperty(prop))
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const magnetic = [...document.querySelectorAll('.magnetic')]
let scrollFrame = 0
function shift() {
  scrollFrame = 0
  if (paused) return
  if (visible) hero.style.setProperty('--drift', Math.min(scrollY * .095, innerWidth * .04) + 'px')
  if (visible)
    sculpture.style.setProperty(
      '--scroll-shift',
      Math.min(130, scrollY * 0.16) + 'px',
    )
  for (const stage of stages) {
    if (!stage.classList.contains('in-view')) continue
    const r = stage.getBoundingClientRect()
    const t = clamp(
      (innerHeight / 2 - r.top - r.height / 2) / (innerHeight / 2),
      -1,
      1,
    )
    stage.style.setProperty('--stage-y', t * 17 + 'px')
    stage.style.setProperty('--stage-text-x', t * -48 + 'px')
  }
}
function scheduleShift() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(shift)
}
addEventListener('scroll', scheduleShift, { passive: true })
addEventListener('resize', scheduleShift, { passive: true })
hero.addEventListener('pointermove', (e) => {
  if (paused || e.pointerType !== 'mouse') return
  const r = hero.getBoundingClientRect()
  const x = clamp((e.clientX - r.left) / r.width, 0, 1)
  const y = clamp((e.clientY - r.top) / r.height, 0, 1)
  hero.style.setProperty('--mx', x * 100 + '%')
  hero.style.setProperty('--my', y * 100 + '%')
  sculpture.style.setProperty('--art-x', (x - 0.5) * -36 + 'px')
  sculpture.style.setProperty('--art-y', (y - 0.5) * -28 + 'px')
  sculpture.style.setProperty('--art-rotate', (x - 0.5) * 5 + 'deg')
})
function resetHero() {
  clear(hero, '--mx', '--my')
  clear(sculpture, '--art-x', '--art-y', '--art-rotate')
}
hero.addEventListener('pointerleave', resetHero)
for (const stage of stages) {
  stage.addEventListener('pointermove', (e) => {
    if (paused || e.pointerType !== 'mouse') return
    const r = stage.getBoundingClientRect()
    const x = clamp((e.clientX - r.left) / r.width, 0, 1)
    const y = clamp((e.clientY - r.top) / r.height, 0, 1)
    stage.style.setProperty('--rx', (0.5 - y) * 9 + 'deg')
    stage.style.setProperty('--ry', (x - 0.5) * 9 + 'deg')
    stage.style.setProperty('--spot-x', x * 100 + '%')
    stage.style.setProperty('--spot-y', y * 100 + '%')
  })
  stage.addEventListener('pointerleave', () =>
    clear(stage, '--rx', '--ry', '--spot-x', '--spot-y'),
  )
}
for (const el of magnetic) {
  el.addEventListener('pointermove', (e) => {
    if (paused || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    el.style.setProperty(
      '--mag-x',
      clamp((e.clientX - r.left - r.width / 2) * 0.12, -6, 6) + 'px',
    )
    el.style.setProperty(
      '--mag-y',
      clamp((e.clientY - r.top - r.height / 2) * 0.16, -5, 5) + 'px',
    )
  })
  el.addEventListener('pointerleave', () => clear(el, '--mag-x', '--mag-y'))
}
document.querySelector('main').addEventListener('pointermove', (e) => {
  if (paused || e.pointerType !== 'mouse') return
  const card = e.target.closest(
    '.tools > div,.solutions details,.repo-overview > div,#repos a',
  )
  if (!card) return
  const r = card.getBoundingClientRect()
  card.style.setProperty('--spot-x', e.clientX - r.left + 'px')
  card.style.setProperty('--spot-y', e.clientY - r.top + 'px')
})
const nav = document.querySelector('.links')
let navTarget = null
function positionNav(link) {
  if (!link) {
    nav.style.setProperty('--nav-opacity', '0')
    return
  }
  nav.style.setProperty('--nav-x', link.offsetLeft + 'px')
  nav.style.setProperty('--nav-w', link.offsetWidth + 'px')
  nav.style.setProperty('--nav-opacity', '1')
}
function activeNav() {
  positionNav(navTarget || nav.querySelector('[aria-current]'))
}
nav.addEventListener('pointerover', (e) => {
  const link = e.target.closest('a')
  if (link) {
    navTarget = link
    activeNav()
  }
})
nav.addEventListener('pointerleave', () => {
  navTarget = null
  activeNav()
})
nav.addEventListener('focusin', (e) => {
  navTarget = e.target.closest('a')
  activeNav()
})
nav.addEventListener('focusout', (e) => {
  if (!nav.contains(e.relatedTarget)) {
    navTarget = null
    activeNav()
  }
})
new MutationObserver(activeNav).observe(nav, {
  subtree: true,
  attributes: true,
  attributeFilter: ['aria-current'],
})
new ResizeObserver(activeNav).observe(nav)
document.fonts.ready.then(activeNav)
activeNav()
for (const button of document.querySelectorAll('[data-demo]')) {
  button.addEventListener('click', () => {
    const details = document
      .getElementById(button.dataset.demo)
      ?.querySelector('details')
    if (!details) return
    details.open = true
    const summary = details.querySelector('summary')
    summary.focus({ preventScroll: true })
    details.scrollIntoView({
      block: 'center',
      behavior: paused || reduced.matches ? 'instant' : 'smooth',
    })
  })
}
function resetMotion() {
  if (paused) {
    resetHero()
    clear(sculpture, '--scroll-shift')
    clear(image, '--art-x', '--art-y', '--scroll-shift')
    for (const stage of stages)
      clear(
        stage,
        '--stage-y',
        '--stage-text-x',
        '--rx',
        '--ry',
        '--spot-x',
        '--spot-y',
      )
    for (const el of magnetic) clear(el, '--mag-x', '--mag-y')
  } else scheduleShift()
}
motion.addEventListener('click', () => {
  resetMotion()
  try {
    localStorage.setItem('portfolio-motion', paused ? 'paused' : 'running')
  } catch {
    /* Optional preference */
  }
})
reduced.addEventListener('change', resetMotion)
scheduleShift()

// Mount the actual app only after an intentional visitor action.
const liveWindow = document.querySelector('.auratune-window')
const liveBody = document.querySelector('#auratune-preview')
const liveStatus = document.querySelector('#auratune-preview-status')
const liveButtons = [...document.querySelectorAll('[data-live-preview]')]
const previewPoster = liveBody.querySelector('img')
let liveFrame = null
function toggleLivePreview() {
  const opening = !liveFrame
  if (opening) {
    liveFrame = document.createElement('iframe')
    liveFrame.title = 'Live interactive AuraTune app'
    liveFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups')
    liveFrame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
    liveFrame.setAttribute('allow', 'autoplay; fullscreen')
    liveFrame.src = 'https://aura-tune-inky.vercel.app/'
    previewPoster.hidden = true
    liveButtons[0].hidden = true
    liveBody.append(liveFrame)
    liveStatus.textContent = 'Interactive embed'
    liveWindow.classList.add('is-interactive')
  } else {
    liveFrame.remove()
    liveFrame = null
    previewPoster.hidden = false
    liveButtons[0].hidden = false
    liveStatus.textContent = 'Public app preview'
    liveWindow.classList.remove('is-interactive')
  }
  for (const button of liveButtons) button.setAttribute('aria-expanded', String(opening))
  const control = liveButtons[1]
  control.firstChild.textContent = opening ? 'Close live preview ' : 'Start live preview '
  if (opening || document.activeElement === liveButtons[0]) control.focus({preventScroll:true})
}
for (const button of liveButtons) button.addEventListener('click', toggleLivePreview)

// Keep the title and its outline in step, including on touch screens.
const letters = [...hero.querySelectorAll('.letter')]
const outlines = [...hero.querySelectorAll('.outline-letter')]
const effects = new Set()
function playEffect(el, frames, duration, delay = 0) {
  if (paused || reduced.matches || !el.animate) return
  const animation = el.animate(frames, {
    duration, delay, easing: 'cubic-bezier(.22,.72,.23,1)', fill: 'backwards',
  })
  effects.add(animation)
  animation.onfinish = animation.oncancel = () => effects.delete(animation)
}
function stopEffects() {
  if (!paused) return
  effects.forEach(effect => effect.cancel())
  hero.style.removeProperty('--drift')
}
motion.addEventListener('click', stopEffects)
reduced.addEventListener('change', stopEffects)
let lastWave = -Infinity
function wave(event) {
  const hit = event.target.closest('.letter')
  if (!hit || paused || performance.now() - lastWave < 145) return
  lastWave = performance.now()
  const origin = letters.indexOf(hit)
  letters.forEach((letter, i) => {
    if ((i < 5) !== (origin < 5)) return
    const distance = Math.abs(i - origin)
    const frames = [
      {translate:'0 0',rotate:'0deg'},
      {translate:'0 -' + (0.105 / (distance + 1)) + 'em',rotate:(i-origin)*.65+'deg',offset:.38},
      {translate:'0 0',rotate:'0deg'},
    ]
    for (const item of [letter,outlines[i]]) playEffect(item, frames, 520, distance*52)
  })
}
hero.addEventListener('pointerover',wave)
hero.addEventListener('pointerdown',wave)

// Roll each navigation label inside its original link hit area.
for (const link of nav.querySelectorAll('a')) {
  const label = document.createElement('span')
  label.className = 'roll-label'
  label.textContent = link.textContent
  const duplicate = label.cloneNode(true)
  duplicate.setAttribute('aria-hidden','true')
  const mask = document.createElement('span')
  mask.className = 'roll-mask'
  mask.append(label,duplicate)
  link.replaceChildren(mask)
}
activeNav()

const entrances = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    const el = entry.target
    entrances.unobserve(el)
    if (el.matches('.display')) {
      const words = el.querySelectorAll('.rise-word')
      words.forEach((word,i) => playEffect(word, [
        {opacity:.15,transform:'translateY(.55em) rotate(4deg)',clipPath:'inset(0 0 90% 0)'},
        {opacity:1,transform:'none',clipPath:'inset(-15% -12% -25% -12%)'},
      ],690,i*72))
    } else {
      playEffect(el,[{opacity:.32,translate:'0 26px',scale:'.975'},{opacity:1,translate:'0 0',scale:'1'}],580,el.matches('.tools > div') ? [...el.parentElement.children].indexOf(el)*72 : 0)
    }
  }
},{threshold:.08})
for (const title of document.querySelectorAll('.display')) {
  const walker = document.createTreeWalker(title,NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  for (const node of nodes) {
    node.replaceWith(...node.textContent.split(/(\s+)/).map(token => {
      if (!token.trim()) return token
      const span = document.createElement('span')
      span.className = 'rise-word'
      span.textContent = token
      return span
    }))
  }
  entrances.observe(title)
}
document.querySelectorAll('.tools > div,.solutions details,.project-info,.repo-overview,.demo-panel,.terminal-wrap').forEach(el=>entrances.observe(el))
document.addEventListener('pointerdown',event=>{
  const target = event.target.closest('button,.primary,.secondary,.tools > div,summary,.featured-overlay')
  if (!target || event.button !== 0) return
  playEffect(target,[{scale:'1'},{scale:'.956',offset:.3},{scale:'1'}],320)
})
document.querySelectorAll('main details').forEach(details=>{
  details.addEventListener('toggle',()=>{
    if (!details.open) return
    for(const child of details.querySelectorAll(':scope > :not(summary)')) {
      playEffect(child,[{opacity:.25,translate:'0 -7px'},{opacity:1,translate:'0 0'}],340)
    }
  })
})
