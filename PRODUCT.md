# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Competition judges and visitors interested in exploring space. Visitors should be able to explore the Solar System interactively and learn about its worlds.

## Product Purpose

A competition website about the creator’s favourite thing in space: black holes. It brings that interest to life through the Sagittarius A* story, alongside an interactive 3D exploration of the Solar System and supporting scientific information.

## Positioning

The experience combines direct 3D exploration of the Sun and eight planets with individual information views, while centring the creator’s interest in black holes through a featured Sagittarius A* story.

## Capabilities and Constraints

- Built with vanilla JavaScript ES modules, Three.js, GSAP, Vite, HTML, and CSS.
- The main scene includes the Sun, eight planets, orbital paths, planetary rotation and orbit animation, background stars and nebulae, and a Sagittarius A* visualization.
- Visitors can rotate and zoom the camera, hover for object information, select planets or the Sun to open detailed views, and open a separate Sagittarius A* story.
- Planet and Sun views present scientific information. The Sagittarius A* view includes explanatory content and further-reading links.
- Planetary sizes, distances, and motion are intentionally stylized for a readable overview, rather than shown to physical scale.
- Preserve the current feature set. Scientific details may evolve as content is reviewed and updated.
- Do not add a frontend framework or treat the artistic black-hole visualization as a scientific simulation.

## Brand Commitments

- The project name is “A Universe of Worlds.”
- Space and astronomy are the subject and organizing theme.
- The competition topic is the creator’s favourite thing about space: black holes.
- Sagittarius A* is the featured example and carries the creator’s personal story.

## Evidence on Hand

- Implemented web experience and source content in `index.html`, `src/`, and `src/assets/`.
- Locally bundled Solar System Scope planetary, solar, cloud, atmosphere, and Saturn ring textures, with attribution and license information in `README.md`.
- Planet and Sun facts and story text in `src/scene/celestialData.js`; planetary scene parameters in `src/scene/planetData.js`.
- Sagittarius A* explanatory text and links to Event Horizon Telescope results and NASA in `index.html`.
- The project is a competition entry; competition name, judging rubric, and deployment destination have not been specified.

## Product Principles

- Let visitors explore astronomical objects directly in 3D.
- Pair the visual experience with clear scientific context.
- Preserve the existing feature set as the experience develops.
- Keep scientific content open to revision as it is reviewed.
