import * as THREE from 'three'

const STAR_LAYERS = [
  { count: 1900, size: 0.8, opacity: 0.42, color: 0x96a9db, near: 145, far: 245 },
  { count: 1050, size: 1.25, opacity: 0.68, color: 0xc5d4ff, near: 100, far: 165 },
  { count: 360, size: 1.9, opacity: 0.88, color: 0xffdfbd, near: 72, far: 108 },
]

function makePositions(count, near, far) {
  const positions = new Float32Array(count * 3)
  const maxAspect = 2.5

  for (let i = 0; i < count; i += 1) {
    const depth = near + Math.random() * (far - near)
    const halfHeight = depth * Math.tan(THREE.MathUtils.degToRad(28 / 2)) * 1.3
    const index = i * 3
    positions[index] = (Math.random() * 2 - 1) * halfHeight * maxAspect
    positions[index + 1] = (Math.random() * 2 - 1) * halfHeight
    positions[index + 2] = -depth
  }

  return positions
}

export function createStarfield() {
  const group = new THREE.Group()
  const resources = []

  for (const layer of STAR_LAYERS) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(
      makePositions(layer.count, layer.near, layer.far),
      3,
    ))

    const material = new THREE.PointsMaterial({
      color: layer.color,
      size: layer.size,
      sizeAttenuation: true,
      transparent: true,
      opacity: layer.opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const stars = new THREE.Points(geometry, material)
    group.add(stars)
    resources.push(geometry, material)
  }

  return {
    object: group,
    dispose() {
      for (const resource of resources) resource.dispose()
    },
  }
}
