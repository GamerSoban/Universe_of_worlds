import { gsap } from 'gsap'
import { CELESTIAL_BODIES, CELESTIAL_SOURCE } from '../scene/celestialData.js'

export function setupCelestialExperience(scene) {
  const card = document.querySelector('#celestial-card')
  const detail = document.querySelector('#celestial-detail')
  const close = detail.querySelector('[data-close-celestial]')
  const openButton = card.querySelector('[data-open-celestial]')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let currentId = null
  let previousFocus = null
  let hideTimer
  let cardTween
  let detailTween
  const showCard = (visible, pointer) => {
    window.clearTimeout(hideTimer)
    if (visible) {
      if (!currentId) return
      const body = CELESTIAL_BODIES[currentId]
      card.querySelector('#celestial-card-kicker').textContent = body.descriptor
      card.querySelector('#celestial-card-title').textContent = body.name
      card.querySelector('#celestial-card-summary').textContent = body.summary
      card.querySelector('[data-open-celestial]').replaceChildren(
        document.createTextNode(body.name === 'The Sun' ? 'Explore the star' : 'Explore this world'),
        Object.assign(document.createElement('span'), { ariaHidden: 'true', textContent: '↗' }),
      )
      card.hidden = false
      if (pointer) {
        const bounds = card.getBoundingClientRect()
        const left = pointer.x > innerWidth / 2 ? pointer.x - bounds.width - 18 : pointer.x + 18
        const top = pointer.y + bounds.height + 18 > innerHeight ? pointer.y - bounds.height - 18 : pointer.y + 18
        card.style.left = `${Math.max(12, Math.min(left, innerWidth - bounds.width - 12))}px`
        card.style.top = `${Math.max(12, Math.min(top, innerHeight - bounds.height - 12))}px`
      }
      cardTween?.kill()
      cardTween = gsap.fromTo(card, {autoAlpha:0,y:8}, {autoAlpha:1,y:0,duration:reducedMotion?0:0.34,ease:'power2.out'})
      return
    }
    if (card.hidden) return
    cardTween?.kill()
    cardTween = gsap.to(card,{autoAlpha:0,y:8,duration:reducedMotion?0:0.25,onComplete:()=>{card.hidden=true}})
  }
  const hideSoon = () => {
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => {
      if (currentId) scene.setCelestialHover(false)
    }, 240)
  }
  const open = (id = currentId) => {
    const body = CELESTIAL_BODIES[id]
    if (!body || !id) return
    if (detail.getAttribute('aria-hidden') === 'false') return
    previousFocus = document.activeElement
    let focused
    try {
      focused = scene.focusCelestialBody(id)
    } catch (error) {
      scene.restoreCelestialSystem(() => {})
      console.error(`Could not focus ${body.name}.`, error)
      return
    }
    if (!focused) return
    try {
      currentId = id
      showCard(false)
      detail.className = `celestial-detail celestial-detail--${body.layout}`
      detail.style.setProperty('--body-accent', body.accent)
      detail.querySelector('.celestial-place').textContent = body.place
      detail.querySelector('#celestial-title').textContent = body.name
      detail.querySelector('.celestial-descriptor').textContent = body.descriptor
      detail.querySelector('.celestial-lead').textContent = body.lead
      detail.querySelector('#celestial-story').textContent = body.story
      detail.querySelector('.celestial-scale').textContent = body.scale
      detail.querySelector('.celestial-facts').innerHTML = body.facts.map(([label,value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join('')
      const article = detail.querySelector('.celestial-article')
      article.replaceChildren()
      body.sections.forEach(([heading,copy]) => {
        const section = document.createElement('section')
        const title = document.createElement('h3')
        const paragraph = document.createElement('p')
        title.textContent = heading
        paragraph.textContent = copy
        section.append(title,paragraph)
        article.append(section)
      })
      const source = document.createElement('a')
      source.href = CELESTIAL_SOURCE
      source.target = '_blank'
      source.rel = 'noreferrer'
      source.textContent = 'NASA planetary fact sheet ↗'
      article.append(source)
      detail.hidden = false
      detail.setAttribute('aria-hidden','false')
      detailTween?.kill()
      detailTween = gsap.fromTo(detail,{autoAlpha:0},{autoAlpha:1,duration:reducedMotion?0:0.55,ease:'power2.out'})
    } catch (error) {
      detail.hidden = true
      detail.setAttribute('aria-hidden','true')
      detailTween?.kill()
      scene.restoreCelestialSystem(() => {})
      console.error('Could not open celestial detail view.', error)
      return
    }
    close.focus({preventScroll:true})
  }
  const closeView = () => {
    const restored = scene.restoreCelestialSystem(() => {
      detail.hidden = true
      detail.setAttribute('aria-hidden','true')
      const canRestore = previousFocus?.matches?.('button,a[href],[tabindex]:not([tabindex="-1"])') && !previousFocus.closest('[hidden]')
      ;(canRestore ? previousFocus : scene.renderer.domElement).focus({preventScroll:true})
    })
    if (!restored) return
    detailTween?.kill()
    detailTween = gsap.to(detail,{autoAlpha:0,delay:reducedMotion?0:0.45,duration:reducedMotion?0:0.35})
  }
  const keydown = (event) => {
    if (detail.hidden) return
    if (event.key === 'Escape') closeView()
    if (event.key === 'Tab') { event.preventDefault(); close.focus() }
  }
  const onCardEnter = () => window.clearTimeout(hideTimer)
  const onCardLeave = () => hideSoon()
  scene.setCelestialHandlers({
    onHover: (visible,pointer) => { if (visible) currentId=scene.hoveredBodyId; showCard(visible,pointer) },
    onMove: (pointer) => { window.clearTimeout(hideTimer); if (card.hidden) { showCard(true, pointer); return }; const bounds=card.getBoundingClientRect(); const left=pointer.x>innerWidth/2?pointer.x-bounds.width-18:pointer.x+18; const top=pointer.y+bounds.height+18>innerHeight?pointer.y-bounds.height-18:pointer.y+18; card.style.left=`${Math.max(12,Math.min(left,innerWidth-bounds.width-12))}px`; card.style.top=`${Math.max(12,Math.min(top,innerHeight-bounds.height-12))}px` },
    onCanvasLeave: hideSoon,
    onSelect: open,
  })
  const handleOpen = () => open()
  openButton.addEventListener('click',handleOpen)
  close.addEventListener('click',closeView)
  card.addEventListener('pointerenter',onCardEnter)
  card.addEventListener('pointerleave',onCardLeave)
  window.addEventListener('keydown',keydown)
  detail.setAttribute('aria-hidden','true')
  return () => { window.clearTimeout(hideTimer); openButton.removeEventListener('click',handleOpen); close.removeEventListener('click',closeView); card.removeEventListener('pointerenter',onCardEnter); card.removeEventListener('pointerleave',onCardLeave); window.removeEventListener('keydown',keydown); cardTween?.kill(); detailTween?.kill(); scene.setCelestialHandlers(null) }
}
