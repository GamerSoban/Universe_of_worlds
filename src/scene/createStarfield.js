import * as THREE from 'three'

const STAR_LAYERS = [
  { count: 2500, size: 3.6, opacity: 0.52, radius: 820, depth: 260 },
  { count: 1450, size: 4.2, opacity: 0.66, radius: 1120, depth: 300 },
  { count: 460, size: 5.2, opacity: 0.8, radius: 1480, depth: 240 },
  { count: 1250, size: 3.2, opacity: 0.42, radius: 900, depth: 360, galacticBand: true },
]

const STAR_TINTS = [
  new THREE.Color('#d8e4ff'),
  new THREE.Color('#f4ead9'),
  new THREE.Color('#b8c9ed'),
  new THREE.Color('#fff2dc'),
]

function makeStarAttributes(layer) {
  const { count, radius, depth } = layer
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)

  for (let i = 0; i < count; i += 1) {
    const azimuth = Math.random() * Math.PI * 2
    const vertical = layer.galacticBand
      ? (Math.random() * 2 - 1) * 0.19
      : Math.random() * 2 - 1
    const ringRadius = Math.sqrt(1 - vertical * vertical)
    const distance = radius + Math.random() * depth
    const index = i * 3

    positions[index] = Math.cos(azimuth) * ringRadius * distance
    positions[index + 1] = vertical * distance
    positions[index + 2] = Math.sin(azimuth) * ringRadius * distance

    const tint = STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)]
    const brightness = 0.62 + Math.random() * 0.48
    colors[index] = tint.r * brightness
    colors[index + 1] = tint.g * brightness
    colors[index + 2] = tint.b * brightness
  }

  return { positions, colors }
}

export function createStarfield() {
  const group = new THREE.Group()
  group.name = 'Parallax starfield'
  const resources = []

  for (const layer of STAR_LAYERS) {
    const geometry = new THREE.BufferGeometry()
    const attributes = makeStarAttributes(layer)
    geometry.setAttribute('position', new THREE.BufferAttribute(
      attributes.positions,
      3,
    ))
    geometry.setAttribute('color', new THREE.BufferAttribute(attributes.colors, 3))
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: layer.size,
      sizeAttenuation: true,
      transparent: true,
      opacity: layer.opacity,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const stars = new THREE.Points(geometry, material)
    if (layer.galacticBand) stars.rotation.set(0.74, -0.28, 0.16)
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
