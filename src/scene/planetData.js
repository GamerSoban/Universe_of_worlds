import mercuryTexture from '../assets/textures/2k_mercury.jpg'
import venusTexture from '../assets/textures/2k_venus_surface.jpg'
import earthTexture from '../assets/textures/2k_earth_daymap.jpg'
import marsTexture from '../assets/textures/2k_mars.jpg'
import jupiterTexture from '../assets/textures/2k_jupiter.jpg'
import saturnTexture from '../assets/textures/2k_saturn.jpg'
import uranusTexture from '../assets/textures/2k_uranus.jpg'
import neptuneTexture from '../assets/textures/2k_neptune.jpg'
import venusAtmosphereTexture from '../assets/textures/2k_venus_atmosphere.jpg'
import earthCloudsTexture from '../assets/textures/2k_earth_clouds.jpg'

// Distances, radii, and speeds are deliberately compressed for a readable overview.
export const PLANETS = [
  { name: 'Mercury', radius: 0.35, orbitalDistance: 4.7, orbitalSpeed: 0.62, rotationSpeed: 0.25, axialTilt: 0.03, initialAngle: 0.1, texture: mercuryTexture, color: 0xb7aaa0 },
  { name: 'Venus', radius: 0.56, orbitalDistance: 7.0, orbitalSpeed: 0.46, rotationSpeed: -0.11, axialTilt: 177.4, initialAngle: 1.8, texture: venusTexture, atmosphereTexture: venusAtmosphereTexture, color: 0xd9aa73 },
  { name: 'Earth', radius: 0.61, orbitalDistance: 9.6, orbitalSpeed: 0.36, rotationSpeed: 0.48, axialTilt: 23.4, initialAngle: 3.8, texture: earthTexture, cloudsTexture: earthCloudsTexture, atmosphereGlow: 0x388cff, color: 0x508bce },
  { name: 'Mars', radius: 0.46, orbitalDistance: 12.2, orbitalSpeed: 0.29, rotationSpeed: 0.44, axialTilt: 25.2, initialAngle: 5.2, texture: marsTexture, color: 0xc66c48 },
  { name: 'Jupiter', radius: 1.55, orbitalDistance: 16.5, orbitalSpeed: 0.17, rotationSpeed: 0.78, axialTilt: 3.1, initialAngle: 2.3, texture: jupiterTexture, color: 0xd6b58c },
  { name: 'Saturn', radius: 1.29, orbitalDistance: 20.2, orbitalSpeed: 0.13, rotationSpeed: 0.7, axialTilt: 26.7, initialAngle: 4.5, texture: saturnTexture, color: 0xd8bd8d, rings: 'saturn' },
  { name: 'Uranus', radius: 0.99, orbitalDistance: 23.5, orbitalSpeed: 0.095, rotationSpeed: -0.48, axialTilt: 97.8, initialAngle: 0.8, texture: uranusTexture, color: 0x8ed7dc, rings: 'uranus' },
  { name: 'Neptune', radius: 0.96, orbitalDistance: 26.8, orbitalSpeed: 0.075, rotationSpeed: 0.52, axialTilt: 28.3, initialAngle: 3.2, texture: neptuneTexture, color: 0x456fd8 },
]

export const SOLAR_SYSTEM = {
  sunRadius: 2.25,
  outerOrbit: PLANETS.at(-1).orbitalDistance,
  maximumPlanetRadius: Math.max(...PLANETS.map((planet) => planet.radius)),
}
