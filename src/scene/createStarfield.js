import * as THREE from 'three'

const STAR_LAYERS = [
  { count: 1900, size: 3.1, opacity: 0.4, color: 0x96a9db, radius: 1000, depth: 100 },
  { count: 1050, size: 4.0, opacity: 0.64, color: 0xc5d4ff, radius: 1280, depth: 100 },
  { count: 360, size: 5.2, opacity: 0.84, color: 0xffdfbd, radius: 1540, depth: 80 },
]

function makePositions(count, radius, depth) {
  const positions = new Float32Array(count * 3)

  for (let i = 0; i < count; i += 1) {
    const azimuth = Math.random() * Math.PI * 2
    const vertical = Math.random() * 2 - 1
    const ringRadius = Math.sqrt(1 - vertical * vertical)
    const distance = radius + Math.random() * depth
    const index = i * 3

    positions[index] = Math.cos(azimuth) * ringRadius * distance
    positions[index + 1] = vertical * distance
    positions[index + 2] = Math.sin(azimuth) * ringRadius * distance
  }

  return positions
}

export function createStarfield() {
  const group = new THREE.Group()
  group.name = 'Parallax starfield'
  const resources = []

  for (const layer of STAR_LAYERS) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(
      makePositions(layer.count, layer.radius, layer.depth),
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
    group.add(new THREE.Points(geometry, material))
    resources.push(geometry, material)
  }

  return {
    object: group,
    dispose() {
      for (const resource of resources) resource.dispose()
    },
  }
}
