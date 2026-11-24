# A Universe of Worlds

A cinematic solar-system exploration website built with vanilla JavaScript, Three.js, GSAP, and Vite. The scene includes a level XZ solar system viewed by an elevated perspective camera, damped mouse orbit and zoom controls, the Sun, eight textured rotating planets, orbital paths, Saturn and Uranus rings, atmospheric overlays, a layered starfield, procedural nebulae, and a distant black hole. Planet selection and camera transitions are not included in this stage.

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
- `src/ui/` contains landing-page interaction.
- `src/style.css` contains responsive presentation styles.
- `public/` contains static public assets.

## Texture attribution

The planetary, Sun, cloud, atmosphere, and Saturn ring maps in `src/assets/textures/` are provided by Solar System Scope. Their texture pack is based on NASA elevation and imagery data and is distributed under the [Creative Commons Attribution 4.0 International license](https://creativecommons.org/licenses/by/4.0/). Source: [Solar System Scope — Free Planet Maps](https://www.solarsystemscope.com/textures/). Attribution: Solar System Scope / INOVE.
