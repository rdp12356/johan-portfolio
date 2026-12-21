// Pointer and scroll work is scheduled in one frame and only for visible scenes.
const root = document.documentElement
const hero = document.querySelector('#home')
const frame = document.querySelector('.hero-photo-frame')
const photo = frame.querySelector('img')
const gallery = document.querySelector('.portrait-gallery')
const timeline = document.querySelector('.timeline')
const back = document.querySelector('#back-to-top')
const preference = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (n,lo=0,hi=1) => Math.max(lo,Math.min(hi,n))
const moving = () => !preference.matches && !root.classList.contains('motion-paused') && !document.hidden
const visibleScenes = new Set()
const mouseScene = { el:null, x:0, y:0 }
let raf=0
let backTimeout=0
const css = (el,name,val) => el.style.setProperty(name,val)
const clear = (el,names) => names.forEach(name=>el.style.removeProperty(name))
const photoVars = ['--photo-x','--photo-y','--photo-rx','--photo-ry','--photo-light-x','--photo-light-y','--photo-scroll']
const galleryVars = ['--gallery-x','--gallery-y','--front-scroll','--back-scroll']
const initialPhoto = () => frame.classList.add('photo-loaded')
if(photo.complete && photo.naturalWidth) initialPhoto()
else photo.addEventListener('load',initialPhoto,{once:true})

function schedule(){
  if(!raf) raf=requestAnimationFrame(update)
}
function update(){
  raf=0
  const show=scrollY>innerHeight*1.1
  root.classList.toggle('scrolled',scrollY>30)
  if(show){
    clearTimeout(backTimeout)
    back.hidden=false
    back.classList.add('visible')
  } else if(!back.hidden && back.classList.contains('visible')){
    back.classList.remove('visible')
    if(document.activeElement===back) document.querySelector('header .brand')?.focus({preventScroll:true})
    if(!moving()) back.hidden=true
    else backTimeout=setTimeout(()=>{if(!back.classList.contains('visible')) back.hidden=true},260)
  }
  if(!moving()) return
  const h=innerHeight
  const readings=[]
  for(const el of visibleScenes) readings.push([el,el.getBoundingClientRect()])
  for(const [el,r] of readings){
    const center=clamp((h/2-r.top-r.height/2)/(h/2),-1,1)
    const entry=clamp((h-r.top)/(h*.72))
    if(el===hero){
      css(frame,'--photo-scroll',Math.min(78,scrollY*.13)+'px')
    }else if(el===gallery){
      css(gallery,'--front-scroll',center*12+'px')
      css(gallery,'--back-scroll',center*-18+'px')
    }else if(el===timeline){
      const p=clamp((h*.64-r.top)/Math.max(r.height,1))
      css(timeline,'--timeline-progress',p)
      const items=[...timeline.querySelectorAll('article')]
      items.forEach((item,i)=>item.classList.toggle('is-passed',p >= i/Math.max(items.length,1)))
    }else if(el.matches('.project-stage')){
      css(el,'--stage-enter',entry)
      css(el,'--stage-travel',Math.abs(center))
    }else if(el.matches('.display')){
      css(el,'--word-drift',center*-5+'px')
    }
  }
  if(mouseScene.el){
    const el=mouseScene.el
    const r=el.getBoundingClientRect()
    const x=clamp((mouseScene.x-r.left)/Math.max(r.width,1))
    const y=clamp((mouseScene.y-r.top)/Math.max(r.height,1))
    if(el===frame){
      css(frame,'--photo-rx',(0.5-y)*5+'deg')
      css(frame,'--photo-ry',(x-.5)*6+'deg')
      css(frame,'--photo-x',(x-.5)*-12+'px')
      css(frame,'--photo-y',(y-.5)*-9+'px')
      css(frame,'--photo-light-x',x*100+'%')
      css(frame,'--photo-light-y',y*100+'%')
    }else{
      css(gallery,'--gallery-x',(x-.5)*-9+'px')
      css(gallery,'--gallery-y',(y-.5)*-9+'px')
    }
  }
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting) visibleScenes.add(entry.target)
    else visibleScenes.delete(entry.target)
  }
  schedule()
},{rootMargin:'60px 0px',threshold:0})
const animated=[hero,gallery,timeline,...document.querySelectorAll('.project-stage,.display')]
animated.forEach(el=>observer.observe(el))
const enter=new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)return
  enter.disconnect()
  if(!moving())return
  gallery.classList.add('is-entering')
  setTimeout(()=>gallery.classList.remove('is-entering'),1100)
},{threshold:.1})
enter.observe(gallery)
const projectReveal = new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    projectReveal.unobserve(entry.target)
    if (!moving()) continue
    entry.target.classList.add('project-revealing')
    setTimeout(()=>entry.target.classList.remove('project-revealing'),850)
  }
},{threshold:.12})
document.querySelectorAll('.project-stage').forEach(stage=>projectReveal.observe(stage))
for(const el of [frame,gallery]){
  el.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!moving()) return
    mouseScene.el=el
    mouseScene.x=e.clientX
    mouseScene.y=e.clientY
    schedule()
  },{passive:true})
  el.addEventListener('pointerleave',()=>{
    if(mouseScene.el===el)mouseScene.el=null
    clear(el,el===frame?photoVars.filter(x=>x!=='--photo-scroll'):galleryVars.filter(x=>x.startsWith('--gallery')))
  })
}
const photoButtons=[...gallery.querySelectorAll('[data-photo]')]
gallery.querySelector('[role=group]').hidden=false
for(const button of photoButtons){
  button.addEventListener('click',()=>{
    gallery.dataset.activePhoto=button.dataset.photo
    photoButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  })
}
back.addEventListener('click',()=>{
  scrollTo({top:0,behavior:moving()?'smooth':'instant'})
})
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule,{passive:true})
function reset(){
  if(!moving()){
    mouseScene.el=null
    clear(frame,photoVars)
    clear(gallery,galleryVars)
    clear(timeline,['--timeline-progress'])
    timeline.querySelectorAll('article').forEach(a=>a.classList.add('is-passed'))
    gallery.classList.remove('is-entering')
    document.querySelectorAll('.project-revealing').forEach(stage=>stage.classList.remove('project-revealing'))
    for(const el of animated)clear(el,['--word-drift','--stage-enter','--stage-travel'])
  }
  schedule()
}
new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:['class']})
preference.addEventListener('change',reset)
document.addEventListener('visibilitychange',reset)
reset()
