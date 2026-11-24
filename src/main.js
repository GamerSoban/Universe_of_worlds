import './style.css'
import { UniverseScene } from './scene/UniverseScene.js'
import { setupLanding } from './ui/landing.js'
import { setupBlackHoleExperience } from './ui/blackHoleExperience.js'

const sceneContainer = document.querySelector('#scene')
const landing = document.querySelector('#landing')
const scene = new UniverseScene(sceneContainer)
const cleanupLanding = setupLanding(landing)
const cleanupBlackHoleExperience = setupBlackHoleExperience(scene)

const cleanup = () => {
  cleanupLanding()
  cleanupBlackHoleExperience()
  scene.dispose()
}

window.addEventListener('pagehide', () => {
  cleanup()
}, { once: true })

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cleanup()
  })
}
