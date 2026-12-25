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
  uniform float uTime;
  uniform vec3 uCameraDirection;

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
    float cameraDrift = sin(uTime * 0.035 + dot(direction, uCameraDirection) * 2.0) * 0.004;
    vec3 skyDirection = normalize(direction + uCameraDirection * cameraDrift);
    vec3 galacticNormal = normalize(vec3(-0.38, 0.54, 0.74));
    float galacticPlane = dot(skyDirection, galacticNormal);
    float milkyWayBand = exp(-pow(galacticPlane * 3.2, 2.0));
    float broadStructure = noise(skyDirection * 13.0 + vec3(uTime * 0.001, 0.0, 0.0));
    float fineStructure = noise(skyDirection * 37.0 + vec3(0.0, uTime * 0.0015, 0.0));
    float structureField = broadStructure * 0.68 + fineStructure * 0.32;
    float structure = smoothstep(0.34, 0.73, structureField);
    float darkDust = smoothstep(0.52, 0.76, broadStructure * 0.42 + (1.0 - fineStructure) * 0.58);
    float starCloud = milkyWayBand * (0.12 + structure * 0.5) * (1.0 - darkDust * 0.46);
    float warmDust = smoothstep(0.42, 0.72, fineStructure) * 0.24;
    vec3 coolStarlight = vec3(0.034, 0.052, 0.082);
    vec3 warmStarlight = vec3(0.078, 0.055, 0.034);
    vec3 color = vec3(0.0025, 0.004, 0.011);
    color += mix(coolStarlight, warmStarlight, warmDust) * starCloud;
    color += vec3(0.006, 0.012, 0.024) * milkyWayBand * (1.0 - darkDust * 0.35);
    float alpha = clamp(milkyWayBand * (0.035 + structure * 0.13) * (1.0 - darkDust * 0.3), 0.0, 0.13);
    gl_FragColor = vec4(color, alpha);
  }
`

export function createDeepSpaceBackground() {
  const geometry = new THREE.SphereGeometry(2200, 48, 32)
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCameraDirection: { value: new THREE.Vector3(0, 0, -1) },
    },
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
    update(time, cameraDirection) {
      material.uniforms.uTime.value = time
      material.uniforms.uCameraDirection.value.copy(cameraDirection)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
