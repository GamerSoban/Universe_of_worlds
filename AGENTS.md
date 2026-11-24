# Project conventions

- Build the experience with vanilla JavaScript ES modules, Three.js, GSAP, Vite, semantic HTML, and CSS. Do not add a frontend framework.
- Keep rendering and scene resources in `src/scene/`; keep interaction behavior in `src/ui/`; let `src/main.js` compose the application.
- Keep planet properties and texture references centralized in `src/scene/planetData.js`. Reuse `Planet` and `Orbit` for each world, and update existing scene objects in the render loop rather than allocating objects per frame.
- Use X for horizontal, Y for vertical, and Z for depth. Keep the Sun at the origin and every orbit in the level XZ plane; rotate orbit groups around Y and achieve the oblique view with camera position only. Do not rotate the solar-system root or incline individual orbits.
- Attach camera controls to the renderer canvas, keep their target at the Sun, and move the camera instead of rotating the solar-system root. Keep distant background layers in world space so camera movement creates parallax naturally.
- Keep DOM access and browser event registration close to the module that owns the behavior. Return cleanup functions for listeners and dispose of Three.js geometries, materials, observers, and renderers when a scene is torn down. Put featured-object interface behavior in `src/ui/` and route camera focus through `UniverseScene` so the solar-system root stays level and unchanged.
- Use responsive CSS and preserve keyboard access, visible focus, and reduced-motion preferences.
- Avoid adding dependencies or introducing abstractions without a concrete need. Do not add planet selection as part of the Sagittarius A* feature; any featured-object camera transition must restore the visitor's previous camera and visibility state.
- Run `npm run build` before considering a change complete. Keep `README.md` aligned with the actual setup and scripts.
