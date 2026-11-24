import { gsap } from 'gsap'

export function setupLanding(landing) {
  const button = landing.querySelector('[data-explore]')
  const intro = landing.querySelector('[data-intro]')
  const status = landing.querySelector('[data-status]')
  const hint = landing.querySelector('[data-hint]')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let hasStarted = false
  let timeline

  const explore = () => {
    if (hasStarted) return
    hasStarted = true
    button.disabled = true
    button.setAttribute('aria-describedby', status.id)
    status.textContent = 'The journey begins.'
    button.blur()
    status.focus({ preventScroll: true })
    landing.classList.add('is-exploring')

    timeline = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      .to(intro, { autoAlpha: 0, y: -16, duration: reducedMotion ? 0 : 0.7 })
      .to(hint, { autoAlpha: 0, duration: reducedMotion ? 0 : 0.3 }, '<')
      .to(button, { scale: 0.96, autoAlpha: 0, duration: reducedMotion ? 0 : 0.45 }, '<0.08')
      .fromTo(status, { autoAlpha: 0, y: 10 }, {
        autoAlpha: 1,
        y: 0,
        duration: reducedMotion ? 0 : 0.7,
      }, '-=0.08')
      .to(status, { autoAlpha: 0, y: -10, duration: reducedMotion ? 0 : 0.55 }, '+=2.4')
      .call(() => status.blur())
  }

  button.addEventListener('click', explore)

  return () => {
    button.removeEventListener('click', explore)
    timeline?.kill()
  }
}
