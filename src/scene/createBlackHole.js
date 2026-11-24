import * as THREE from 'three'

const diskVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const diskFragmentShader = `
  uniform float time;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float radius = length(p) * 2.0;
    float angle = atan(p.y, p.x);
    float bands = 0.5 + 0.5 * sin(radius * 110.0 + sin(angle * 7.0 + time * 0.3) * 4.0 - time * 1.7);
    float innerHeat = 1.0 - smoothstep(0.42, 0.66, radius);
    vec3 warm = vec3(1.0, 0.34, 0.1);
    vec3 hot = vec3(1.0, 0.78, 0.45);
    vec3 cool = vec3(0.18, 0.5, 0.92);
    vec3 color = mix(warm, hot, bands * 0.66 + innerHeat * 0.24);
    color = mix(color, cool, smoothstep(0.72, 0.98, radius) * 0.48);
    float ringMask = smoothstep(0.4, 0.45, radius) * (1.0 - smoothstep(0.95, 1.0, radius));
    float alpha = ringMask * (0.28 + bands * 0.42);
    gl_FragColor = vec4(color, alpha);
  }
`

const haloFragmentShader = `
  varying vec2 vUv;
  void main() {
    float radius = length((vUv - 0.5) * 2.0);
    float glow = exp(-radius * 5.2) * (1.0 - smoothstep(0.72, 1.0, radius));
    vec3 color = mix(vec3(0.38, 0.08, 0.025), vec3(1.0, 0.42, 0.13), 1.0 - radius);
    gl_FragColor = vec4(color, glow * 0.52);
  }
`

export function createBlackHole() {
  const group = new THREE.Group()
  group.name = 'Distant black hole'

  const horizonGeometry = new THREE.SphereGeometry(4.6, 32, 24)
  const horizonMaterial = new THREE.MeshBasicMaterial({ color: 0x010106, toneMapped: false })
  const horizon = new THREE.Mesh(horizonGeometry, horizonMaterial)
  group.add(horizon)

  const diskGeometry = new THREE.RingGeometry(5.2, 12.5, 128, 4)
  const diskMaterial = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: diskVertexShader,
    fragmentShader: diskFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  const disk = new THREE.Mesh(diskGeometry, diskMaterial)
  disk.rotation.x = THREE.MathUtils.degToRad(63)
  disk.rotation.z = THREE.MathUtils.degToRad(-14)
  group.add(disk)

  const haloGeometry = new THREE.PlaneGeometry(34, 34)
  const haloMaterial = new THREE.ShaderMaterial({
    vertexShader: diskVertexShader,
    fragmentShader: haloFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  const halo = new THREE.Mesh(haloGeometry, haloMaterial)
  halo.rotation.copy(disk.rotation)
  halo.position.z = -0.16
  group.add(halo)

  const photonRingGeometry = new THREE.TorusGeometry(4.95, 0.12, 8, 128)
  const photonRingMaterial = new THREE.MeshBasicMaterial({
    color: 0xffc18d,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
  const photonRing = new THREE.Mesh(photonRingGeometry, photonRingMaterial)
  photonRing.rotation.copy(disk.rotation)
  group.add(photonRing)

  const innerDiskGeometry = new THREE.RingGeometry(5.0, 7.1, 128, 2)
  const innerDiskMaterial = new THREE.MeshBasicMaterial({
    color: 0x81c9ff,
    transparent: true,
    opacity: 0.27,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  const innerDisk = new THREE.Mesh(innerDiskGeometry, innerDiskMaterial)
  innerDisk.rotation.copy(disk.rotation)
  group.add(innerDisk)
  group.scale.setScalar(3.6)

  return {
    object: group,
    update(time) {
      diskMaterial.uniforms.time.value = time
      disk.rotation.z = THREE.MathUtils.degToRad(-14) + time * 0.012
      innerDisk.rotation.z = THREE.MathUtils.degToRad(-14) - time * 0.02
      photonRing.rotation.z = disk.rotation.z
    },
    dispose() {
      horizonGeometry.dispose()
      horizonMaterial.dispose()
      diskGeometry.dispose()
      diskMaterial.dispose()
      haloGeometry.dispose()
      haloMaterial.dispose()
      photonRingGeometry.dispose()
      photonRingMaterial.dispose()
      innerDiskGeometry.dispose()
      innerDiskMaterial.dispose()
    },
  }
}
