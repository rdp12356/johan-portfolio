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
let scrollFrame = 0
function shift() {
  scrollFrame = 0
  if (paused || !visible) return
  image.style.setProperty(
    '--scroll-shift',
    Math.min(120, scrollY * 0.13) + 'px',
  )
}
addEventListener(
  'scroll',
  () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(shift)
  },
  { passive: true },
)
hero.addEventListener('pointermove', (e) => {
  if (paused || e.pointerType !== 'mouse') return
  const r = hero.getBoundingClientRect()
  image.style.setProperty('--art-x', (e.clientX / r.width - 0.5) * -18 + 'px')
  image.style.setProperty(
    '--art-y',
    ((e.clientY - r.top) / r.height - 0.5) * -14 + 'px',
  )
})
hero.addEventListener('pointerleave', () => {
  image.style.removeProperty('--art-x')
  image.style.removeProperty('--art-y')
})
motion.addEventListener('click', () => {
  if (paused) {
    image.style.removeProperty('--art-x')
    image.style.removeProperty('--art-y')
    image.style.removeProperty('--scroll-shift')
  }
  try {
    localStorage.setItem('portfolio-motion', paused ? 'paused' : 'running')
  } catch {
    /* Optional preference */
  }
})
for (const card of document.querySelectorAll('.depth-card')) {
  card.addEventListener('pointermove', (e) => {
    if (paused || e.pointerType !== 'mouse') return
    const rect = card.getBoundingClientRect()
    card.style.setProperty(
      '--rx',
      (0.5 - (e.clientY - rect.top) / rect.height) * 7 + 'deg',
    )
    card.style.setProperty(
      '--ry',
      ((e.clientX - rect.left) / rect.width - 0.5) * 7 + 'deg',
    )
  })
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--rx')
    card.style.removeProperty('--ry')
  })
}
