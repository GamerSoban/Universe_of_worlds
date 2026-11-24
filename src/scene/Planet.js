import * as THREE from 'three'
import saturnRingTexture from '../assets/textures/2k_saturn_ring_alpha.png'

const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewDirection;
  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDirection = normalize(-viewPosition.xyz);
    gl_Position = projectionMatrix * viewPosition;
  }
`

const atmosphereFragmentShader = `
  uniform vec3 atmosphereColor;
  varying vec3 vNormal;
  varying vec3 vViewDirection;
  void main() {
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDirection)), 0.0), 3.2);
    gl_FragColor = vec4(atmosphereColor, fresnel * 0.56);
  }
`

const RING_STYLES = {
  uranus: [
    { inner: 1.18, outer: 1.27, color: 0x9bbdc0, opacity: 0.58 },
    { inner: 1.31, outer: 1.34, color: 0x718e91, opacity: 0.7 },
    { inner: 1.38, outer: 1.46, color: 0xaac8c8, opacity: 0.42 },
  ],
}

export class Planet {
  constructor(data, textureLoader) {
    this.data = data
    this.textureLoader = textureLoader
    this.resources = []
    this.disposed = false

    this.object = new THREE.Group()
    this.axialGroup = new THREE.Group()
    this.axialGroup.rotation.z = THREE.MathUtils.degToRad(data.axialTilt)
    this.object.add(this.axialGroup)

    const geometry = new THREE.SphereGeometry(data.radius, 48, 32)
    const material = new THREE.MeshStandardMaterial({
      color: data.color,
      roughness: 0.9,
      metalness: 0,
    })
    this.resources.push(geometry, material)
    this.surface = new THREE.Mesh(geometry, material)
    this.surface.name = data.name
    this.axialGroup.add(this.surface)

    this.cloudLayer = null
    this.atmosphereLayer = null
    if (data.cloudsTexture) this.addTextureLayer(data.cloudsTexture, 'clouds')
    if (data.atmosphereTexture) this.addTextureLayer(data.atmosphereTexture, 'atmosphere')
    if (data.atmosphereGlow) this.addAtmosphereGlow(data.atmosphereGlow)
    if (data.rings) this.addRings(data.rings)
    this.loadSurfaceTexture(textureLoader, material, data.texture)
  }

  addTextureLayer(url, type) {
    const isCloudLayer = type === 'clouds'
    const geometry = new THREE.SphereGeometry(this.data.radius * (isCloudLayer ? 1.012 : 1.025), 48, 32)
    const material = new THREE.MeshStandardMaterial({
      color: isCloudLayer ? 0xffffff : 0xe1c38e,
      roughness: isCloudLayer ? 1 : 0.72,
      metalness: 0,
      transparent: true,
      opacity: isCloudLayer ? 0.58 : 0.28,
      depthWrite: false,
      side: THREE.FrontSide,
    })
    const layer = new THREE.Mesh(geometry, material)
    layer.name = `${this.data.name} ${type}`
    this.axialGroup.add(layer)
    this.resources.push(geometry, material)
    if (isCloudLayer) this.cloudLayer = layer
    else this.atmosphereLayer = layer
    this.loadSurfaceTexture(this.textureLoader, material, url, isCloudLayer ? 'clouds' : 'atmosphere')
  }

  addAtmosphereGlow(color) {
    const geometry = new THREE.SphereGeometry(this.data.radius * 1.055, 48, 32)
    const material = new THREE.ShaderMaterial({
      uniforms: { atmosphereColor: { value: new THREE.Color(color) } },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const glow = new THREE.Mesh(geometry, material)
    glow.name = `${this.data.name} atmospheric glow`
    this.axialGroup.add(glow)
    this.resources.push(geometry, material)
  }

  addRings(styleName) {
    if (styleName === 'saturn') {
      this.addSaturnRings()
      return
    }

    const styles = RING_STYLES[styleName]
    const segments = 96

    for (const style of styles) {
      const geometry = new THREE.RingGeometry(
        this.data.radius * style.inner,
        this.data.radius * style.outer,
        segments,
      )
      const material = new THREE.MeshStandardMaterial({
        color: style.color,
        roughness: 1,
        metalness: 0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: style.opacity,
        depthWrite: false,
      })
      const ring = new THREE.Mesh(geometry, material)
      ring.rotation.x = Math.PI / 2
      ring.renderOrder = 1
      this.axialGroup.add(ring)
      this.resources.push(geometry, material)
    }
  }

  addSaturnRings() {
    const innerRadius = this.data.radius * 1.22
    const outerRadius = this.data.radius * 2.24
    const segments = 256
    const positions = []
    const uvs = []
    const indices = []

    for (let i = 0; i <= segments; i += 1) {
      const angle = (i / segments) * Math.PI * 2
      const cosine = Math.cos(angle)
      const sine = Math.sin(angle)
      positions.push(
        innerRadius * cosine, 0, innerRadius * sine,
        outerRadius * cosine, 0, outerRadius * sine,
      )
      uvs.push(0, 0.5, 1, 0.5)
      if (i < segments) {
        const start = i * 2
        indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
      }
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const material = new THREE.MeshStandardMaterial({
      color: 0xf0ddbd,
      roughness: 1,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
    const ring = new THREE.Mesh(geometry, material)
    ring.renderOrder = 1
    this.axialGroup.add(ring)
    this.resources.push(geometry, material)

    this.loadSurfaceTexture(this.textureLoader, material, saturnRingTexture, 'ring')
  }

  loadSurfaceTexture(textureLoader, material, url, textureRole = 'surface') {
    textureLoader.load(url, (map) => {
      if (this.disposed) {
        map.dispose()
        return
      }
      map.colorSpace = THREE.SRGBColorSpace
      map.anisotropy = 4
      if (textureRole === 'ring') {
        material.map = map
        material.alphaMap = map
      } else {
        material.map = map
        if (textureRole === 'clouds') material.alphaMap = map
      }
      material.needsUpdate = true
      this.resources.push(map)
    }, undefined, () => {
      // The base color remains as a local fallback if a map cannot be decoded.
      console.warn(`Could not load ${this.data.name} ${textureRole} texture; using its fallback appearance.`)
    })
  }

  update(elapsed) {
    this.surface.rotation.y = elapsed * this.data.rotationSpeed
    if (this.cloudLayer) this.cloudLayer.rotation.y = elapsed * (this.data.rotationSpeed + 0.025)
    if (this.atmosphereLayer) this.atmosphereLayer.rotation.y = elapsed * (this.data.rotationSpeed + 0.008)
  }

  dispose() {
    this.disposed = true
    for (const resource of this.resources) resource.dispose()
    this.resources.length = 0
  }
}
