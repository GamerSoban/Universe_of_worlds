# A Universe of Worlds

A cinematic solar-system exploration website built with vanilla JavaScript, Three.js, GSAP, and Vite. The scene includes a level XZ solar system viewed by an elevated perspective camera, damped mouse orbit and zoom controls, the Sun, eight textured rotating planets, orbital paths, Saturn and Uranus rings, atmospheric overlays, a layered starfield, procedural nebulae, and a distant Sagittarius A* visualization. Visitors can hover the black hole to reveal a cursor-following card, then enter its scientific and personal story and return to their prior solar-system view.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Setup

Install the project dependencies:

```sh
npm install
```

## Development

Start the Vite development server:

```sh
npm run dev
```

Open the local URL printed by Vite. Use `Ctrl+C` to stop the server.

## Production build

Create the production bundle:

```sh
npm run build
```

Preview the built site locally:

```sh
npm run preview
```

## Project structure

- `src/main.js` starts the scene and UI.
- `src/scene/` contains the Three.js scene, OrbitControls setup, starfield, and central light.
- `src/scene/createDeepSpaceBackground.js` and `src/scene/createBlackHole.js` create procedural background visuals.
- `src/scene/planetData.js` contains the centralized planet properties and texture references.
- `src/assets/textures/` contains locally bundled planetary maps.
- `src/ui/` contains landing-page and Sagittarius A* interface interactions.
- `src/style.css` contains responsive presentation styles.
- `public/` contains static public assets.

## Sagittarius A* feature

The black hole uses a lightweight procedural Three.js model in the existing renderer. Its animated accretion disc and photon-ring cue are artistic visualizations, not a simulation or a direct visible-light image. The expanded view reuses the same WebGL scene and camera, temporarily hiding the solar system and restoring the visitor's previous camera framing on return. The `blackhole-hero-section.tsx` reference mentioned in the assignment was not present in the supplied files, so no external shader or additional renderer was added. Scientific context and sources are included in the view.

## Texture attribution

The planetary, Sun, cloud, atmosphere, and Saturn ring maps in `src/assets/textures/` are provided by Solar System Scope. Their texture pack is based on NASA elevation and imagery data and is distributed under the [Creative Commons Attribution 4.0 International license](https://creativecommons.org/licenses/by/4.0/). Source: [Solar System Scope — Free Planet Maps](https://www.solarsystemscope.com/textures/). Attribution: Solar System Scope / INOVE.
