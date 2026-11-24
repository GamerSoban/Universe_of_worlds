import * as THREE from 'three'

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    vec2 p = vUv;
    float n = noise(p * 5.0) * 0.55 + noise(p * 12.0) * 0.3 + noise(p * 25.0) * 0.15;
    float blueCloud = smoothstep(0.52, 0.78, n) * exp(-distance(p, vec2(0.27, 0.58)) * 2.1);
    float violetCloud = smoothstep(0.54, 0.8, n) * exp(-distance(p, vec2(0.75, 0.34)) * 2.4);
    float haze = blueCloud + violetCloud;
    vec3 color = mix(vec3(0.025, 0.07, 0.16), vec3(0.16, 0.075, 0.22), violetCloud);
    color = mix(color, vec3(0.055, 0.17, 0.27), blueCloud);
    float alpha = clamp(haze * 0.24, 0.0, 0.12);
    gl_FragColor = vec4(color, alpha);
  }
`

export function createDeepSpaceBackground() {
  const geometry = new THREE.PlaneGeometry(720, 360)
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'Procedural nebula backdrop'
  mesh.position.z = -250
  mesh.renderOrder = -10

  return {
    object: mesh,
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
