import * as THREE from 'three'

const vertexShader = `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  varying vec3 vDirection;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec3(1.0, 0.0, 0.0));
    float c = hash(i + vec3(0.0, 1.0, 0.0));
    float d = hash(i + vec3(1.0, 1.0, 0.0));
    float e = hash(i + vec3(0.0, 0.0, 1.0));
    float f1 = hash(i + vec3(1.0, 0.0, 1.0));
    float g = hash(i + vec3(0.0, 1.0, 1.0));
    float h = hash(i + vec3(1.0, 1.0, 1.0));
    return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y),
               mix(mix(e, f1, f.x), mix(g, h, f.x), f.y), f.z);
  }

  void main() {
    vec3 direction = normalize(vDirection);
    float clouds = noise(direction * 13.0) * 0.58 + noise(direction * 31.0) * 0.28 + noise(direction * 67.0) * 0.14;
    float blueRegion = pow(max(dot(direction, normalize(vec3(-0.28, -0.28, -0.92))), 0.0), 3.0);
    float violetRegion = pow(max(dot(direction, normalize(vec3(0.56, 0.02, -0.83))), 0.0), 4.0);
    float cloudMask = smoothstep(0.42, 0.72, clouds);
    float blueCloud = cloudMask * blueRegion;
    float violetCloud = cloudMask * violetRegion;
    vec3 color = vec3(0.014, 0.026, 0.065);
    color += vec3(0.035, 0.12, 0.2) * blueCloud;
    color += vec3(0.13, 0.045, 0.18) * violetCloud;
    float alpha = clamp(blueCloud * 0.45 + violetCloud * 0.32, 0.0, 0.22);
    gl_FragColor = vec4(color, alpha);
  }
`

export function createDeepSpaceBackground() {
  const geometry = new THREE.SphereGeometry(2200, 48, 32)
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'Procedural nebula sky shell'
  mesh.renderOrder = -10
  mesh.frustumCulled = false

  return {
    object: mesh,
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
