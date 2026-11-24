import * as THREE from 'three'
import sunTexture from '../assets/textures/2k_sun.jpg'

export function createCentralLight(textureLoader) {
  const group = new THREE.Group()
  group.name = 'Sun'
  let disposed = false

  const coreGeometry = new THREE.SphereGeometry(2.25, 48, 32)
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xff8b27,
    emissiveIntensity: 0.9,
    roughness: 1,
    metalness: 0,
  })
  const core = new THREE.Mesh(coreGeometry, coreMaterial)
  core.userData.celestialId = 'sun'
  const surfaceTexture = textureLoader.load(sunTexture, (map) => {
    if (disposed) {
      map.dispose()
      return
    }
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    coreMaterial.map = map
    coreMaterial.emissiveMap = map
    coreMaterial.needsUpdate = true
  }, undefined, () => {
    console.warn('Could not load the Sun texture; using its emissive fallback material.')
  })

  const glowGeometry = new THREE.SphereGeometry(1, 40, 28)
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffb65c,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide,
    toneMapped: false,
  })
  const glow = new THREE.Mesh(glowGeometry, glowMaterial)
  const light = new THREE.PointLight(0xffd08c, 1050, 110, 1.6)

  const coronaCanvas = document.createElement('canvas')
  coronaCanvas.width = 256
  coronaCanvas.height = 256
  const context = coronaCanvas.getContext('2d')
  const gradient = context.createRadialGradient(128, 128, 28, 128, 128, 128)
  gradient.addColorStop(0, 'rgba(255, 188, 97, 0.38)')
  gradient.addColorStop(0.24, 'rgba(245, 139, 53, 0.15)')
  gradient.addColorStop(0.62, 'rgba(191, 91, 45, 0.035)')
  gradient.addColorStop(1, 'rgba(100, 52, 34, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)

  const coronaTexture = new THREE.CanvasTexture(coronaCanvas)
  const coronaMaterial = new THREE.SpriteMaterial({
    map: coronaTexture,
    color: 0xffd198,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
  const corona = new THREE.Sprite(coronaMaterial)

  glow.scale.setScalar(3.2)
  corona.scale.set(15, 15, 1)
  group.add(corona, core, glow, light)

  return {
    object: group,
    selectable: core,
    animate(time) {
      const pulse = 1 + Math.sin(time * 0.45) * 0.025
      glow.scale.setScalar(3.2 * pulse)
      light.intensity = 1050 + Math.sin(time * 0.45) * 15
      core.rotation.y = time * 0.025
    },
    dispose() {
      disposed = true
      surfaceTexture.dispose()
      coronaTexture.dispose()
      coronaMaterial.dispose()
      coreGeometry.dispose()
      coreMaterial.dispose()
      glowGeometry.dispose()
      glowMaterial.dispose()
    },
  }
}
