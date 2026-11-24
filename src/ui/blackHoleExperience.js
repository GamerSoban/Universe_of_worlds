import { gsap } from 'gsap'

export function setupBlackHoleExperience(scene) {
  const card = document.querySelector('#black-hole-card')
  const detail = document.querySelector('#black-hole-detail')
  const closeButton = detail.querySelector('[data-close-black-hole]')
  const openButtons = [...document.querySelectorAll('[data-open-black-hole]')]
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const duration = reducedMotion ? 0 : 0.42
  let cardTimeline
  let detailTimeline
  let hideTimer
  let isOpen = false
  let previousFocus = null
  const onCardPointerEnter = () => window.clearTimeout(hideTimer)

  const positionCard = (pointer) => {
    if (card.hidden || !pointer) return
    window.clearTimeout(hideTimer)
    const bounds = card.getBoundingClientRect()
    const left = pointer.x > window.innerWidth / 2
      ? pointer.x - bounds.width - 18
      : pointer.x + 18
    const top = pointer.y + bounds.height + 18 > window.innerHeight
      ? pointer.y - bounds.height - 18
      : pointer.y + 18
    card.style.left = `${Math.max(12, Math.min(left, window.innerWidth - bounds.width - 12))}px`
    card.style.top = `${Math.max(12, Math.min(top, window.innerHeight - bounds.height - 12))}px`
  }

  const showCard = (show, pointer) => {
    window.clearTimeout(hideTimer)
    if (show) {
      if (!card.hidden) {
        positionCard(pointer)
        return
      }
      card.hidden = false
      positionCard(pointer)
      cardTimeline?.kill()
      cardTimeline = gsap.fromTo(card,
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: duration * 0.8, ease: 'power2.out' },
      )
      return
    }
    if (card.hidden) return
    cardTimeline?.kill()
    cardTimeline = gsap.to(card, {
      autoAlpha: 0,
      y: 8,
      duration: duration * 0.65,
      ease: 'power2.in',
      onComplete: () => { card.hidden = true },
    })
  }

  const scheduleCardHide = () => {
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => scene.setBlackHoleHover(false), 240)
  }

  const open = () => {
    if (isOpen) return
    if (!scene.focusBlackHole()) return
    isOpen = true
    previousFocus = document.activeElement
    window.clearTimeout(hideTimer)
    showCard(false)
    detail.hidden = false
    detail.setAttribute('aria-hidden', 'false')
    detailTimeline?.kill()
    detailTimeline = gsap.fromTo(detail,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: reducedMotion ? 0 : 0.6, ease: 'power2.out' },
    )
    closeButton.focus({ preventScroll: true })
  }

  const close = () => {
    if (!isOpen) return
    isOpen = false
    detailTimeline?.kill()
    const restored = scene.restoreSolarSystem(() => {
      detail.hidden = true
      detail.setAttribute('aria-hidden', 'true')
      const canRestoreFocus = previousFocus?.matches?.('button, a[href], [tabindex]:not([tabindex="-1"])')
        && !previousFocus.closest('[hidden]')
      const focusTarget = canRestoreFocus ? previousFocus : scene.renderer.domElement
      focusTarget.focus({ preventScroll: true })
    })
    if (!restored) {
      isOpen = true
      return
    }
    detailTimeline = gsap.to(detail, {
      autoAlpha: 0,
      delay: reducedMotion ? 0 : 0.78,
      duration: reducedMotion ? 0 : 0.38,
      ease: 'power2.in',
    })
  }

  const onKeyDown = (event) => {
    if (!isOpen) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== 'Tab') return
    const focusable = [...detail.querySelectorAll('a[href], button:not([disabled])')]
      .filter((element) => element.getClientRects().length > 0)
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  scene.setBlackHoleHandlers({
    onHover: (hovered, pointer) => showCard(hovered, pointer),
    onMove: positionCard,
    onCanvasLeave: scheduleCardHide,
    onSelect: open,
  })
  openButtons.forEach((button) => button.addEventListener('click', open))
  closeButton.addEventListener('click', close)
  card.addEventListener('pointerenter', onCardPointerEnter)
  card.addEventListener('pointerleave', scheduleCardHide)
  window.addEventListener('keydown', onKeyDown)
  detail.setAttribute('aria-hidden', 'true')

  return () => {
    window.clearTimeout(hideTimer)
    openButtons.forEach((button) => button.removeEventListener('click', open))
    closeButton.removeEventListener('click', close)
    card.removeEventListener('pointerenter', onCardPointerEnter)
    card.removeEventListener('pointerleave', scheduleCardHide)
    window.removeEventListener('keydown', onKeyDown)
    cardTimeline?.kill()
    detailTimeline?.kill()
    scene.setBlackHoleHandlers(null)
  }
}
