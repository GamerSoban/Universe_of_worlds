import * as THREE from 'three'
import { createCentralLight } from './createCentralLight.js'
import { createStarfield } from './createStarfield.js'
import { createDeepSpaceBackground } from './createDeepSpaceBackground.js'
import { createBlackHole } from './createBlackHole.js'
import { SolarSystem, SOLAR_SYSTEM } from './SolarSystem.js'

const CAMERA_ELEVATION = THREE.MathUtils.degToRad(22)
const FRAME_FILL = 0.85

export class UniverseScene {
  constructor(container) {
    this.container = container
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#03050d')
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 600)
    this.camera.up.set(0, 1, 0)
    this.camera.position.set(0, 30, 74)
    this.camera.lookAt(0, 0, 0)

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.15
    this.renderer.domElement.setAttribute('aria-hidden', 'true')
    this.container.append(this.renderer.domElement)

    this.textureLoader = new THREE.TextureLoader()
    this.starfield = createStarfield()
    this.deepSpace = createDeepSpaceBackground()
    this.blackHole = createBlackHole()
    this.background = new THREE.Group()
    this.background.add(this.deepSpace.object, this.starfield.object, this.blackHole.object)
    this.centralLight = createCentralLight(this.textureLoader)
    this.solarSystem = new SolarSystem(this.textureLoader)
    this.ambientLight = new THREE.AmbientLight(0x8999c3, 0.045)
    this.scene.add(
      this.background,
      this.centralLight.object,
      this.solarSystem.object,
      this.ambientLight,
    )

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.isVisible = !document.hidden
    this.frameId = null
    this.elapsed = 0
    this.previousTime = 0
    this.disposed = false

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(this.container)
    this.onVisibilityChange = () => {
      this.isVisible = !document.hidden
      if (this.isVisible) this.start()
      else this.stop()
    }
    document.addEventListener('visibilitychange', this.onVisibilityChange)

    this.resize()
    this.render(0)
    if (!this.reducedMotion) this.start()
  }

  resize() {
    const width = Math.max(1, this.container.clientWidth)
    const height = Math.max(1, this.container.clientHeight)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    const orbitRadius = SOLAR_SYSTEM.outerOrbit
    const bodyMargin = SOLAR_SYSTEM.maximumPlanetRadius
    const horizontalRadius = orbitRadius + bodyMargin
    const verticalRadius = orbitRadius * Math.sin(CAMERA_ELEVATION) + bodyMargin
    const depthRadius = orbitRadius * Math.cos(CAMERA_ELEVATION)
    const tangentVertical = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    const tangentHorizontal = tangentVertical * this.camera.aspect
    const horizontalDistance = Math.sqrt(
      depthRadius ** 2 + (horizontalRadius / (tangentHorizontal * FRAME_FILL)) ** 2,
    )
    const verticalDistance = depthRadius + verticalRadius / (tangentVertical * FRAME_FILL)
    const distance = Math.max(horizontalDistance, verticalDistance)
    this.camera.position.set(
      0,
      distance * Math.sin(CAMERA_ELEVATION),
      distance * Math.cos(CAMERA_ELEVATION),
    )
    this.camera.lookAt(0, 0, 0)
    this.camera.updateMatrixWorld()
    this.background.position.copy(this.camera.position)
    this.background.quaternion.copy(this.camera.quaternion)

    const blackHoleDepth = 210
    const backgroundHalfHeight = blackHoleDepth * tangentVertical
    const backgroundHalfWidth = backgroundHalfHeight * this.camera.aspect
    this.blackHole.object.position.set(backgroundHalfWidth * 0.66, backgroundHalfHeight * 0.48, -blackHoleDepth)
    this.renderer.setSize(width, height, false)
  }

  start() {
    if (this.disposed || !this.isVisible || this.reducedMotion || this.frameId !== null) return
    this.previousTime = 0
    this.frameId = window.requestAnimationFrame((time) => this.animate(time))
  }

  animate(time) {
    this.frameId = null
    if (this.disposed || !this.isVisible) return

    if (this.previousTime) this.elapsed += Math.min((time - this.previousTime) / 1000, 0.05)
    this.previousTime = time
    this.starfield.object.rotation.y = this.elapsed * 0.0025
    this.starfield.object.rotation.x = Math.sin(this.elapsed * 0.08) * 0.0015
    this.centralLight.animate(this.elapsed)
    this.solarSystem.update(this.elapsed)
    this.blackHole.update(this.elapsed)
    this.render(this.elapsed)
    this.frameId = window.requestAnimationFrame((nextTime) => this.animate(nextTime))
  }

  render() {
    this.renderer.render(this.scene, this.camera)
  }

  stop() {
    if (this.frameId !== null) {
      window.cancelAnimationFrame(this.frameId)
      this.frameId = null
    }
    this.previousTime = 0
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.stop()
    this.resizeObserver.disconnect()
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    this.starfield.dispose()
    this.deepSpace.dispose()
    this.blackHole.dispose()
    this.centralLight.dispose()
    this.solarSystem.dispose()
    this.background.removeFromParent()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
