import * as THREE from 'three'

export class Orbit {
  constructor(data, planet, geometry, material) {
    this.data = data
    this.planet = planet
    this.object = new THREE.Group()
    this.object.name = `${data.name} orbit`
    this.object.rotation.y = data.initialAngle

    this.path = new THREE.LineLoop(geometry, material)
    this.path.scale.setScalar(data.orbitalDistance)
    this.path.renderOrder = -1
    this.object.add(this.path)

    this.planet.object.position.set(data.orbitalDistance, 0, 0)
    this.object.add(this.planet.object)
  }

  update(elapsed) {
    this.object.rotation.y = this.data.initialAngle + elapsed * this.data.orbitalSpeed
    this.planet.update(elapsed)
  }

  dispose() {
    this.planet.dispose()
  }
}
