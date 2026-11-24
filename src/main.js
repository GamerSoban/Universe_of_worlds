import './style.css'
import { UniverseScene } from './scene/UniverseScene.js'
import { setupLanding } from './ui/landing.js'

const sceneContainer = document.querySelector('#scene')
const landing = document.querySelector('#landing')
const scene = new UniverseScene(sceneContainer)
const cleanupLanding = setupLanding(landing)

window.addEventListener('pagehide', () => {
  cleanupLanding()
  scene.dispose()
}, { once: true })

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cleanupLanding()
    scene.dispose()
  })
}
