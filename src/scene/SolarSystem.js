import * as THREE from 'three'
import { Orbit } from './Orbit.js'
import { Planet } from './Planet.js'
import { PLANETS, SOLAR_SYSTEM } from './planetData.js'

function createUnitOrbitGeometry() {
  const points = []
  const segments = 192
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2
    points.push(new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)))
  }
  return new THREE.BufferGeometry().setFromPoints(points)
}

export class SolarSystem {
  constructor(textureLoader = new THREE.TextureLoader()) {
    this.object = new THREE.Group()
    this.textureLoader = textureLoader
    this.orbitGeometry = createUnitOrbitGeometry()
    this.orbitMaterial = new THREE.LineBasicMaterial({
      color: 0xb5a17e,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    })
    this.orbits = PLANETS.map((data) => {
      const planet = new Planet(data, this.textureLoader)
      const orbit = new Orbit(data, planet, this.orbitGeometry, this.orbitMaterial)
      planet.surface.userData.celestialId = data.name.toLowerCase()
      this.object.add(orbit.object)
      return orbit
    })
    this.selectables = this.orbits.map(({ planet }) => planet.surface)
  }

  update(elapsed) {
    for (const orbit of this.orbits) orbit.update(elapsed)
  }

  dispose() {
    for (const orbit of this.orbits) orbit.dispose()
    this.orbitGeometry.dispose()
    this.orbitMaterial.dispose()
  }
}

export { SOLAR_SYSTEM }
