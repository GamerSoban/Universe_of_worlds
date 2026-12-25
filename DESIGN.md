---
name: A Universe of Worlds
description: A quiet, cinematic field guide to the Solar System and Sagittarius A*.
colors:
  primary: "#d2ad7e"
  pale-gold: "#d8c29f"
  deep-space: "#03050d"
  scene-space: "#02030a"
  black-hole-black: "#010103"
  warm-ivory: "#f4f0e8"
  muted-ink: "rgba(232, 230, 224, 0.58)"
typography:
  display:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "clamp(62px, 7.8vw, 108px)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.065em"
  black-hole-title:
    fontFamily: "'Segoe UI', Arial, sans-serif"
    fontSize: "clamp(72px, 8vw, 150px)"
    fontWeight: 300
    lineHeight: 0.98
    letterSpacing: "-0.075em"
  body:
    fontFamily: "'Segoe UI', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', monospace"
    fontSize: "10px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.13em"
rounded:
  control: "2px"
  mark: "50%"
components:
  explore-button:
    backgroundColor: "rgba(14, 16, 25, 0.48)"
    textColor: "#f3e8d6"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 21px 0 25px"
    height: "54px"
  info-card:
    backgroundColor: "rgba(5, 6, 11, 0.96)"
    textColor: "#f5eee3"
    rounded: "0px"
    padding: "25px 27px 0"

# Design System: A Universe of Worlds

## Overview

**Creative North Star: “A Quiet Observatory”**

The interface frames a live 3D astronomy scene like a field guide viewed from a quiet observatory. The Solar System remains the main visual subject; interface elements sit lightly over it, using restrained editorial copy and small technical labels to help visitors understand what they are seeing.

The same visual language carries into the object stories. Planet and Sun views pair large serif names with readable scientific context and object-specific accent colors. The Sagittarius A* story uses a more spacious, near-black reading field that keeps its luminous visualization present behind the text. Atmospheric overlays and soft shadows support legibility and depth without turning the experience into a conventional stack of cards.

**Key Characteristics:**
- Cinematic, contemplative, and scientific.
- Deep-space darks with antique-gold and warm-ivory details.
- Editorial serif display type paired with plain sans-serif reading text and monospaced labels.
- Sparse, faint blue space texture with restrained camera-aware movement.
- A live 3D scene framed by restrained, layered interface elements.

## Colors

The palette is built around deep-space black, warm ivory, and a restrained antique-gold accent. The distant sky adds only a faint cool-blue note; planet stories may introduce a subject-specific accent.

### Primary
- **Antique Gold**: Marks the Explore action, small identity details, links, and story headings. Keep it an accent against the dark field.
- **Pale Gold**: Softens the landing title and provides a quieter highlight for secondary emphasis.

### Neutral
- **Deep Space**: The base page and scene surround; use it to keep the 3D objects legible.
- **Scene Space**: The Three.js scene background, just darker than the page surface.
- **Black-Hole Black**: The darker reading field behind the Sagittarius A* story.
- **Warm Ivory**: Main headings and essential body text.
- **Muted Ink**: Secondary masthead, footer, and supporting labels.

### Named Rules
**The One Accent Rule.** Gold carries emphasis in small, deliberate places; let the astronomical imagery provide most of the color.

## Typography

**Display Font:** Georgia (with Times New Roman, serif fallback)
**Body Font:** Segoe UI (with Arial, sans-serif fallback)
**Label/Mono Font:** SFMono-Regular (with Consolas, Liberation Mono, monospace fallbacks)

**Character:** The serif face gives planet names and editorial headings a measured, book-like quality. Sans-serif paragraphs stay familiar and readable, while monospaced uppercase labels add a precise observatory-note feel.

### Hierarchy
- **Display** (400, responsive 62–108px, line-height 0.9): Landing title; tightly set in two lines where the layout allows.
- **Black-hole title** (300, responsive 72–150px, line-height 0.98): Sagittarius A* expanded view; light sans-serif lettering distinguishes this feature from the planet stories.
- **Story heading** (400, responsive 58–112px, line-height 0.92): Planet and Sun names in the expanded views.
- **Body** (400, 16px, line-height 1.75): Landing subtitle and readable story copy; long-form article paragraphs use a more open line-height.
- **Label** (400, 10px, letter spacing 0.13em, uppercase when navigational): Masthead, edition, coordinates, and compact control hints.

### Named Rules
**The Three Voices Rule.** Use serif for editorial names, sans-serif for reading, and monospace for short metadata; do not use monospaced type for long paragraphs.

## Layout

The main experience fills the viewport. A perspective Three.js canvas sits behind a vignette, with the landing title aligned to the left, a slim masthead at the top, and a quiet footer near the lower edge. The canvas remains available around the text so the planets and distant background retain visual depth.

Expanded stories use a readable text column over the live scene. On desktop, the content is offset from the left edge and the planetary object remains visible to the side. Planet and Sun stories scroll as a single document. The Sagittarius A* story uses the same long-form reading approach, with its own darker overlay. At widths up to 850px, story copy becomes a single-column flow and the overlay shifts from a horizontal fade to a vertical shade. At 600px and below, outer page margins tighten, the coordinate footer detail is hidden, and the landing title scales for the narrow viewport. The layout supports widths down to 320px.

## Elevation & Depth

Depth comes first from the live Three.js scene: spheres, orbital paths, stars, a shader-built deep-space shell, and the black-hole visualization. Sparse blue texture drifts slowly and responds subtly to camera direction; higher noise thresholds keep the sky from reading as a broad cloud or smoke field. The interface adds layered radial and linear shades to protect text contrast while preserving the scene. Hover information cards receive a soft shadow and a fine edge; use those lifted treatments for transient information, not every content section.

### Named Rules
**The Scene-First Rule.** UI overlays should frame the celestial objects and leave the 3D scene visible wherever the reading task permits.

## Shapes

The interface uses a mostly square-cornered editorial form. The primary action has a very slight 2px radius; hover cards use a fine border and square silhouette. The small brand mark is circular and crosshair-like, a single observatory cue. Fine rules divide facts and article sections. Reserve rounded geometry for the mark and the celestial objects themselves.

## Components

### Buttons
- **Explore:** A compact, outlined action with a quiet dark fill, uppercase monospace label, and small diagonal arrow. It grows slightly brighter and adds a restrained gold halo on hover. Keyboard focus uses a clearly visible gold outline.
- **Return to the solar system:** A transparent text button with a left arrow, uppercase monospace label, and gold focus outline. Keep it fixed near the upper-left edge of story views.
- **Hover-card action:** A full-width text row separated by a fine top rule. Its background and text brighten on hover; preserve its pointer target across the card width.

### Cards / Containers
- **Celestial hover card:** A compact, cursor-positioned information panel with a fine warm edge, dark layered fill, and a short accent rule. It holds a descriptor, object name, a concise summary, and one action.
- **Expanded story:** A scrollable editorial column over the 3D scene rather than a rounded dashboard card. Planet and Sun stories use an object-specific accent; Sagittarius A* uses a darker field and keeps its illustrative accretion disc visible behind the copy.

### Navigation
- **Masthead and footer:** Sparse, edge-aligned overlays in small uppercase monospace type. The masthead combines the circular mark and field-guide label with the current edition; the footer carries a short closing phrase and Solar System coordinates.
- **Field-note eyebrow:** A short uppercase label and fine blue-to-gold rule introduce the landing title without adding a second call to action.
- **Object navigation:** Visitors use the canvas to orbit, zoom, hover, and select. The Explore button begins the experience; story views provide a persistent return action.

### Signature Components
- **Celestial story:** Large serif object name, place label, descriptor, short lead, overview, compact facts, and scrollable subject-specific sections. Keep the rendered object visible behind the atmospheric shade.
- **Sagittarius A* story:** A large light sans-serif title, personal favourite note, quick facts, explanatory sections, visualization caveat, and further-reading links in a scrollable dark view.

## Do's and Don'ts

### Do:
- **Do** preserve the dark canvas and warm-ivory text contrast.
- **Do** use antique gold for key actions, focus indicators, small rules, and restrained editorial emphasis.
- **Do** keep planet and Sun story accents connected to the selected object.
- **Do** keep long-form story copy scrollable and within a readable column.
- **Do** let the 3D objects remain visible through targeted gradients and atmospheric shading.
- **Do** keep distant-space texture sparse, faint, and cool-toned.
- **Do** respect the reduced-motion preference already supported by the interface.

### Don't:
- **Don't** flatten the live astronomy scene into a static background image.
- **Don't** turn every story section into an elevated card.
- **Don't** use glow as a general-purpose border or emphasis treatment; reserve it for the scene and selected interactive states.
- **Don't** replace the established serif, sans-serif, and monospace roles with an unrelated type system.
- **Don't** treat the artistic Sagittarius A* visualization as a scientifically exact rendering.
- **Don't** use broad violet cloud fields or add particle layers and post-processing to simulate a nebula.
