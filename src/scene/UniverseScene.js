import * as THREE from 'three'
import { gsap } from 'gsap'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createCentralLight } from './createCentralLight.js'
import { createStarfield } from './createStarfield.js'
import { createDeepSpaceBackground } from './createDeepSpaceBackground.js'
import { createBlackHole } from './createBlackHole.js'
import { SolarSystem, SOLAR_SYSTEM } from './SolarSystem.js'

const CAMERA_ELEVATION = THREE.MathUtils.degToRad(22)
const FRAME_FILL = 0.85
const MIN_CAMERA_DISTANCE = Math.max(16, SOLAR_SYSTEM.sunRadius * 6)

function fadeInOpaqueMaterials(objects, reducedMotion, onComplete) {
  const materials = new Set()
  objects.forEach((object) => object.traverse((child) => {
    if ((!child.isMesh && !child.isLine) || !child.material) return
    const meshMaterials = Array.isArray(child.material) ? child.material : [child.material]
    meshMaterials.forEach((material) => {
      if (material.transparent || material.opacity < 1) return
      material.transparent = true
      material.opacity = 0
      material.needsUpdate = true
      materials.add(material)
    })
  }))
  const finish = () => {
    materials.forEach((material) => {
      material.transparent = false
      material.opacity = 1
      material.needsUpdate = true
    })
    onComplete?.()
  }
  if (!materials.size || reducedMotion) {
    finish()
    return null
  }
  return gsap.to([...materials], { opacity: 1, duration: 0.72, ease: 'power2.out', onComplete: finish })
}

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
    this.renderer.domElement.tabIndex = -1
    this.container.append(this.renderer.domElement)

    this.textureLoader = new THREE.TextureLoader()
    this.starfield = createStarfield()
    this.deepSpace = createDeepSpaceBackground()
    this.blackHole = createBlackHole()
    this.centralLight = createCentralLight(this.textureLoader)
    this.solarSystem = new SolarSystem(this.textureLoader)
    this.ambientLight = new THREE.AmbientLight(0x8999c3, 0.07)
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
    this.backgroundViewDirection = new THREE.Vector3()
    this.animationSpeed = 1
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
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()
    this.pointerDown = null
    this.blackHoleHandlers = null
    this.celestialHandlers = null
    this.hoveredBodyId = null
    this.pickTargets = [...this.solarSystem.selectables, this.centralLight.selectable, this.blackHole.object]
    this.blackHoleFocusState = null
    this.focusTimeline = null
    this.sceneFadeTween = null
    this.isBlackHoleFocused = false
    this.onCanvasPointerDown = (event) => {
      this.pointerDown = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
    }
    this.onCanvasPointerMove = (event) => {
      if (this.pointerDown?.id === event.pointerId) {
        const distance = Math.hypot(event.clientX - this.pointerDown.x, event.clientY - this.pointerDown.y)
        if (distance > 5) this.pointerDown.dragged = true
      }
      if (this.pointerDown?.dragged) {
        this.setBlackHoleHover(false)
        return
      }
      this.updatePointerHover(event)
    }
    this.onWindowPointerUp = (event) => {
      if (!this.pointerDown || this.pointerDown.id !== event.pointerId) return
      const wasClick = !this.pointerDown.dragged && event.button === 0
      this.pointerDown = null
      if (wasClick) {
        const bodyId = this.pickCelestialBody(event)
        if (bodyId === 'sagittarius-a') this.blackHoleHandlers?.onSelect?.()
        else if (bodyId) this.celestialHandlers?.onSelect?.(bodyId)
      }
    }
    this.onCanvasPointerLeave = () => {
      if (this.pointerDown?.dragged) return
      if (this.hoveredBodyId) this.scheduleHoveredBodyHide()
    }
    this.renderer.domElement.addEventListener('pointerdown', this.onCanvasPointerDown)
    this.renderer.domElement.addEventListener('pointermove', this.onCanvasPointerMove)
    this.renderer.domElement.addEventListener('pointerleave', this.onCanvasPointerLeave)
    window.addEventListener('pointerup', this.onWindowPointerUp)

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
    this.renderer.setSize(width, height, false)

    if (this.isBlackHoleFocused) {
      if (!this.focusTimeline) {
        const cameraOffset = this.camera.position.clone().sub(this.controls.target)
        const horizontalFramingOffset = cameraOffset.length()
          * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
          * this.camera.aspect
          * 0.38
        const screenRight = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion)
        this.controls.target.copy(this.blackHole.object.position)
          .addScaledVector(screenRight, -horizontalFramingOffset)
        this.camera.position.copy(this.controls.target).add(cameraOffset)
        this.controls.update()
      }
      return
    }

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
  }

  positionBlackHole() {
    const distantOffset = new THREE.Vector3(470, 280, -1550)
      .applyQuaternion(this.camera.quaternion)
    this.blackHole.object.position.copy(this.camera.position).add(distantOffset)
    this.blackHole.object.quaternion.copy(this.camera.quaternion)
  }

  setBlackHoleHandlers(handlers) {
    this.blackHoleHandlers = handlers
  }

  setCelestialHandlers(handlers) {
    this.celestialHandlers = handlers
  }

  pickCelestialBody(event) {
    if (this.isBlackHoleFocused || this.isCelestialFocused) return null
    const bounds = this.renderer.domElement.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return null
    this.pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster.intersectObjects(this.pickTargets, true)[0]
    if (!hit) return null
    let ancestor = hit.object
    while (ancestor && ancestor !== this.blackHole.object) ancestor = ancestor.parent
    if (ancestor === this.blackHole.object) return 'sagittarius-a'
    return hit.object.userData.celestialId || null
  }

  updatePointerHover(event) {
    const id = this.pickCelestialBody(event)
    if (id === this.hoveredBodyId) {
      if (id) this.hoveredHandler(id)?.onMove?.({ x: event.clientX, y: event.clientY })
      return
    }
    if (this.hoveredBodyId) this.hoveredHandler(this.hoveredBodyId)?.onHover?.(false)
    this.hoveredBodyId = id
    this.renderer.domElement.classList.toggle('is-black-hole-hovered', Boolean(id))
    if (id) this.hoveredHandler(id)?.onHover?.(true, { x: event.clientX, y: event.clientY })
  }

  hoveredHandler(id) {
    return id === 'sagittarius-a' ? this.blackHoleHandlers : this.celestialHandlers
  }

  scheduleHoveredBodyHide() {
    const id = this.hoveredBodyId
    this.hoveredHandler(id)?.onCanvasLeave?.()
  }

  focusCelestialBody(id) {
    if (this.isBlackHoleFocused || this.isCelestialFocused || this.focusTimeline || this.disposed) return false
    const orbit = this.solarSystem.orbits.find(({ data }) => data.name.toLowerCase() === id)
    const body = id === 'sun' ? this.centralLight.selectable : orbit?.planet.surface
    if (!body) return false
    const worldPosition = body.getWorldPosition(new THREE.Vector3())
    const cameraOffset = this.camera.position.clone().sub(this.controls.target)
    if (!Number.isFinite(worldPosition.x) || cameraOffset.lengthSq() === 0) return false
    this.setBlackHoleHover(false)
    this.isCelestialFocused = true
    this.animationSpeed = 0
    this.celestialFocusState = {
      position: this.camera.position.clone(), target: this.controls.target.clone(),
      minDistance: this.controls.minDistance, maxDistance: this.controls.maxDistance,
      enabled: this.controls.enabled, solarVisible: this.solarSystem.orbits.map(({ object }) => object.visible),
      centralVisible: this.centralLight.object.visible, selected: id, orbit,
    }
    this.controls.enabled = false
    this.solarSystem.orbits.forEach(({ object, path, planet }) => {
      object.visible = planet === orbit?.planet
      path.visible = false
    })
    this.centralLight.object.visible = true
    const offset = cameraOffset.normalize()
    const frameRadius = id === 'sun'
      ? 2.25
      : orbit.data.radius * (id === 'saturn' ? 2.35 : id === 'uranus' ? 1.55 : 1.12)
    const distance = id === 'sun' ? 13 : Math.max(4, frameRadius * 6.2)
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion)
    const framingOffset = distance * 0.12
    const target = worldPosition.clone().addScaledVector(right, -framingOffset)
    const destination = worldPosition.clone().addScaledVector(offset, distance).addScaledVector(right, -framingOffset)
    this.focusTimeline?.kill()
    this.focusTimeline = gsap.timeline({defaults:{duration:this.reducedMotion?0:1.35,ease:'power3.inOut'},onComplete:()=>{this.controls.target.copy(target);this.controls.minDistance=Math.max(0.5,distance*0.35);this.controls.maxDistance=distance*3;this.controls.enabled=false;this.controls.update();this.focusTimeline=null}})
      .to(this.camera.position,{x:destination.x,y:destination.y,z:destination.z},0)
      .to(this.controls.target,{x:target.x,y:target.y,z:target.z},0)
    return true
  }

  restoreCelestialSystem(onComplete) {
    if (!this.isCelestialFocused || !this.celestialFocusState || this.disposed) return false
    this.focusTimeline?.kill()
    this.controls.enabled = false
    const state = this.celestialFocusState
    this.focusTimeline = gsap.timeline({defaults:{duration:this.reducedMotion?0:1.1,ease:'power3.inOut'},onComplete:()=>{
      this.controls.target.copy(state.target); this.controls.minDistance=state.minDistance; this.controls.maxDistance=state.maxDistance
      this.controls.enabled=state.enabled
      this.solarSystem.update(this.elapsed)
      const fadeTargets = []
      this.solarSystem.orbits.forEach((orbit,index)=>{
        orbit.object.visible=state.solarVisible[index]
        orbit.path.visible=true
        if (state.solarVisible[index]) {
          orbit.object.traverse((object) => {
            if (!object.isMesh || !object.material) return
            const materials = Array.isArray(object.material) ? object.material : [object.material]
            for (const material of materials) {
              if (material.transparent || material.opacity < 1) continue
              material.transparent = true
              material.opacity = 0
              material.needsUpdate = true
              fadeTargets.push(material)
            }
          })
          orbit.path.material.transparent = true
          orbit.path.material.opacity = 0
          fadeTargets.push(orbit.path.material)
        }
      })
      this.centralLight.object.visible=state.centralVisible
      if (state.centralVisible) this.centralLight.object.traverse((object) => {
        if (!object.isMesh || !object.material) return
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of materials) {
          if (material.transparent || material.opacity < 1) continue
          material.transparent = true
          material.opacity = 0
          material.needsUpdate = true
          fadeTargets.push(material)
        }
      })
      if (!fadeTargets.length) {
        this.isCelestialFocused = false
        this.celestialFocusState = null
        this.focusTimeline = null
        this.controls.update()
        onComplete?.()
        return
      }
      this.isCelestialFocused=false; this.celestialFocusState=null; this.focusTimeline=null
      this.controls.update()
      if (this.reducedMotion) {
        fadeTargets.forEach((material) => { material.opacity = 1; material.transparent = false; material.needsUpdate = true })
        onComplete?.()
        return
      }
      this.sceneFadeTween?.kill()
      this.sceneFadeTween = gsap.to(fadeTargets, { opacity: 1, duration: 0.7, ease: 'power2.out', onComplete: () => {
        fadeTargets.forEach((material) => { material.transparent = false; material.needsUpdate = true })
        this.sceneFadeTween = null
        onComplete?.()
      } })
    }}).to(this.camera.position,{x:state.position.x,y:state.position.y,z:state.position.z},0).to(this.controls.target,{x:state.target.x,y:state.target.y,z:state.target.z},0)
    return true
  }

  isPointerOverBlackHole(event) {
    if (this.isBlackHoleFocused) return false
    const bounds = this.renderer.domElement.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      return false
    }
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(this.pointer, this.camera)
    return this.raycaster.intersectObject(this.blackHole.object, true).length > 0
  }

  setBlackHoleHover(hovered, event) {
    if (this.isBlackHoleFocused || this.isCelestialFocused) return
    if (hovered) return
    if (this.hoveredBodyId) this.hoveredHandler(this.hoveredBodyId)?.onHover?.(false)
    this.hoveredBodyId = null
    this.blackHoleHovered = false
    this.renderer.domElement.classList.remove('is-black-hole-hovered')
  }

  focusBlackHole() {
    if (this.isBlackHoleFocused || this.isCelestialFocused || this.focusTimeline || this.disposed) return false
    if (!this.blackHole.object.position.lengthSq()) return false
    this.setBlackHoleHover(false)
    this.isBlackHoleFocused = true
    this.blackHoleFocusState = {
      position: this.camera.position.clone(),
      target: this.controls.target.clone(),
      minDistance: this.controls.minDistance,
      maxDistance: this.controls.maxDistance,
      enabled: this.controls.enabled,
      solarSystemVisible: this.solarSystem.object.visible,
      sunVisible: this.centralLight.object.visible,
    }
    this.controls.enabled = false
    this.solarSystem.object.visible = false
    this.centralLight.object.visible = false

    const viewOffset = new THREE.Vector3(0, 0, 128).applyQuaternion(this.blackHole.object.quaternion)
    const horizontalFramingOffset = 128
      * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
      * this.camera.aspect
      * 0.38
    const screenRight = new THREE.Vector3(1, 0, 0).applyQuaternion(this.blackHole.object.quaternion)
    const target = this.blackHole.object.position.clone().addScaledVector(screenRight, -horizontalFramingOffset)
    const destination = target.clone().add(viewOffset)
    this.focusTimeline?.kill()
    this.focusTimeline = gsap.timeline({
      defaults: { duration: this.reducedMotion ? 0 : 1.45, ease: 'power3.inOut' },
      onComplete: () => {
        this.controls.target.copy(target)
        this.controls.minDistance = 68
        this.controls.maxDistance = 360
        this.controls.enabled = true
        this.controls.update()
        this.focusTimeline = null
      },
    })
      .to(this.camera.position, { x: destination.x, y: destination.y, z: destination.z }, 0)
      .to(this.controls.target, { x: target.x, y: target.y, z: target.z }, 0)
    return true
  }

  restoreSolarSystem(onComplete) {
    if (!this.isBlackHoleFocused || !this.blackHoleFocusState || this.disposed) return false
    this.focusTimeline?.kill()
    this.controls.enabled = false
    const state = this.blackHoleFocusState
    this.focusTimeline = gsap.timeline({
      defaults: { duration: this.reducedMotion ? 0 : 1.25, ease: 'power3.inOut' },
      onComplete: () => {
        this.controls.target.copy(state.target)
        this.controls.minDistance = state.minDistance
        this.controls.maxDistance = state.maxDistance
        this.controls.enabled = state.enabled
        this.solarSystem.object.visible = state.solarSystemVisible
        this.centralLight.object.visible = state.sunVisible
        this.controls.update()
        this.blackHoleFocusState = null
        this.focusTimeline = null
        this.sceneFadeTween?.kill()
        this.sceneFadeTween = fadeInOpaqueMaterials([this.solarSystem.object, this.centralLight.object], this.reducedMotion, () => {
          this.sceneFadeTween = null
          this.isBlackHoleFocused = false
          onComplete?.()
        })
      },
    })
      .to(this.camera.position, { x: state.position.x, y: state.position.y, z: state.position.z }, 0)
      .to(this.controls.target, { x: state.target.x, y: state.target.y, z: state.target.z }, 0)
    return true
  }

  start() {
    if (this.disposed || !this.isVisible || this.frameId !== null) return
    this.previousTime = 0
    this.frameId = window.requestAnimationFrame((time) => this.animate(time))
  }

  animate(time) {
    this.frameId = null
    if (this.disposed || !this.isVisible) return

    if (this.focusTimeline) this.camera.lookAt(this.controls.target)
    else this.controls.update()
    if (!this.reducedMotion) {
      const delta = this.previousTime ? Math.min((time - this.previousTime) / 1000, 0.05) : 0
      this.previousTime = time
      if (!this.isCelestialFocused) {
        this.animationSpeed = Math.min(1, this.animationSpeed + delta / 1.6)
        this.elapsed += delta * this.animationSpeed
        this.centralLight.animate(this.elapsed)
        this.solarSystem.update(this.elapsed)
        this.blackHole.update(this.elapsed)
      }
    }
    this.render()

    if (!this.reducedMotion) {
      this.frameId = window.requestAnimationFrame((nextTime) => this.animate(nextTime))
    }
  }

  render() {
    this.deepSpace.update(this.elapsed, this.camera.getWorldDirection(this.backgroundViewDirection))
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
    this.focusTimeline?.kill()
    this.sceneFadeTween?.kill()
    this.resizeObserver.disconnect()
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    this.controls.removeEventListener('start', this.onControlsStart)
    this.controls.removeEventListener('change', this.onControlsChange)
    this.controls.dispose()
    this.renderer.domElement.removeEventListener('pointerdown', this.onCanvasPointerDown)
    this.renderer.domElement.removeEventListener('pointermove', this.onCanvasPointerMove)
    this.renderer.domElement.removeEventListener('pointerleave', this.onCanvasPointerLeave)
    window.removeEventListener('pointerup', this.onWindowPointerUp)
    this.starfield.dispose()
    this.deepSpace.dispose()
    this.blackHole.dispose()
    this.centralLight.dispose()
    this.solarSystem.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
