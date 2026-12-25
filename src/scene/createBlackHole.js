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
    float flow = 0.5 + 0.5 * sin(radius * 72.0 + sin(angle * 3.0 + time * 0.24) * 2.4
      + sin(angle * 8.0 - time * 0.37) * 1.1 - time * 1.1);
    float innerHeat = 1.0 - smoothstep(0.4, 0.7, radius);
    float brightArc = pow(max(0.0, 0.5 + 0.5 * cos(angle - time * 0.09)), 3.0);
    vec3 warm = vec3(0.72, 0.2, 0.055);
    vec3 hot = vec3(1.0, 0.72, 0.39);
    vec3 cool = vec3(0.2, 0.43, 0.69);
    vec3 color = mix(warm, hot, flow * 0.5 + innerHeat * 0.24 + brightArc * 0.25);
    color = mix(color, cool, smoothstep(0.77, 1.0, radius) * 0.36);
    float ringMask = smoothstep(0.4, 0.46, radius) * (1.0 - smoothstep(0.94, 1.0, radius));
    float alpha = ringMask * (0.42 + flow * 0.43 + brightArc * 0.16);
    gl_FragColor = vec4(color, alpha);
  }
`

const haloFragmentShader = `
  varying vec2 vUv;
  void main() {
    float radius = length((vUv - 0.5) * 2.0);
    float glow = exp(-radius * 4.4) * (1.0 - smoothstep(0.76, 1.0, radius));
    vec3 color = mix(vec3(0.24, 0.055, 0.018), vec3(1.0, 0.5, 0.2), 1.0 - radius);
    gl_FragColor = vec4(color, glow * 0.7);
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
    opacity: 0.92,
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
    opacity: 0.38,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  const innerDisk = new THREE.Mesh(innerDiskGeometry, innerDiskMaterial)
  innerDisk.rotation.copy(disk.rotation)
  group.add(innerDisk)
  group.scale.setScalar(6.6)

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
