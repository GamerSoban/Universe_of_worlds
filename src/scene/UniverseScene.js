import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createCentralLight } from './createCentralLight.js'
import { createStarfield } from './createStarfield.js'
import { createDeepSpaceBackground } from './createDeepSpaceBackground.js'
import { createBlackHole } from './createBlackHole.js'
import { SolarSystem, SOLAR_SYSTEM } from './SolarSystem.js'

const CAMERA_ELEVATION = THREE.MathUtils.degToRad(22)
const FRAME_FILL = 0.85
const MIN_CAMERA_DISTANCE = Math.max(16, SOLAR_SYSTEM.sunRadius * 6)

export class UniverseScene {
  constructor(container) {
    this.container = container
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#02030a')
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 3000)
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
    this.centralLight = createCentralLight(this.textureLoader)
    this.solarSystem = new SolarSystem(this.textureLoader)
    this.ambientLight = new THREE.AmbientLight(0x8999c3, 0.045)
    this.scene.add(
      this.deepSpace.object,
      this.starfield.object,
      this.blackHole.object,
      this.centralLight.object,
      this.solarSystem.object,
      this.ambientLight,
    )

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.target.set(0, 0, 0)
    this.controls.enableRotate = true
    this.controls.enableZoom = true
    this.controls.enablePan = false
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.065
    this.controls.rotateSpeed = 0.55
    this.controls.zoomSpeed = 0.7
    this.controls.minPolarAngle = THREE.MathUtils.degToRad(18)
    this.controls.maxPolarAngle = THREE.MathUtils.degToRad(84)
    this.controls.minDistance = MIN_CAMERA_DISTANCE

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.isVisible = !document.hidden
    this.frameId = null
    this.elapsed = 0
    this.previousTime = 0
    this.frameDistance = null
    this.disposed = false

    this.resize()
    this.positionBlackHole()
    this.onControlsStart = () => {
      if (this.reducedMotion && this.isVisible) this.start()
    }
    this.onControlsChange = () => {
      if (this.reducedMotion && this.isVisible) this.start()
    }
    this.controls.addEventListener('start', this.onControlsStart)
    this.controls.addEventListener('change', this.onControlsChange)

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(this.container)
    this.onVisibilityChange = () => {
      this.isVisible = !document.hidden
      if (!this.isVisible) this.stop()
      else if (this.reducedMotion) {
        this.controls.update()
        this.render()
      } else {
        this.start()
      }
    }
    document.addEventListener('visibilitychange', this.onVisibilityChange)

    this.render()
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
    const frameDistance = Math.max(horizontalDistance, verticalDistance)
    const maxDistance = Math.max(frameDistance * 1.45, frameDistance + 60)

    this.controls.maxDistance = maxDistance
    if (this.frameDistance === null) {
      this.camera.position.set(
        0,
        frameDistance * Math.sin(CAMERA_ELEVATION),
        frameDistance * Math.cos(CAMERA_ELEVATION),
      )
    } else {
      const currentDistance = this.camera.position.distanceTo(this.controls.target)
      const zoomRatio = currentDistance / this.frameDistance
      const nextDistance = THREE.MathUtils.clamp(
        frameDistance * zoomRatio,
        this.controls.minDistance,
        maxDistance,
      )
      const offset = this.camera.position.clone().sub(this.controls.target)
      const spherical = new THREE.Spherical().setFromVector3(offset)
      spherical.radius = nextDistance
      this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(spherical))
    }

    this.frameDistance = frameDistance
    this.controls.update()
    this.renderer.setSize(width, height, false)
  }

  positionBlackHole() {
    const distantOffset = new THREE.Vector3(470, 280, -1550)
      .applyQuaternion(this.camera.quaternion)
    this.blackHole.object.position.copy(this.camera.position).add(distantOffset)
    this.blackHole.object.quaternion.copy(this.camera.quaternion)
  }

  start() {
    if (this.disposed || !this.isVisible || this.frameId !== null) return
    this.previousTime = 0
    this.frameId = window.requestAnimationFrame((time) => this.animate(time))
  }

  animate(time) {
    this.frameId = null
    if (this.disposed || !this.isVisible) return

    this.controls.update()
    if (!this.reducedMotion) {
      if (this.previousTime) this.elapsed += Math.min((time - this.previousTime) / 1000, 0.05)
      this.previousTime = time
      this.centralLight.animate(this.elapsed)
      this.solarSystem.update(this.elapsed)
      this.blackHole.update(this.elapsed)
    }
    this.render()

    if (!this.reducedMotion) {
      this.frameId = window.requestAnimationFrame((nextTime) => this.animate(nextTime))
    }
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
    this.controls.removeEventListener('start', this.onControlsStart)
    this.controls.removeEventListener('change', this.onControlsChange)
    this.controls.dispose()
    this.starfield.dispose()
    this.deepSpace.dispose()
    this.blackHole.dispose()
    this.centralLight.dispose()
    this.solarSystem.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
