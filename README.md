# Chameleon Aperture

A self-contained, original HTML5 Canvas action-puzzle game. No package install, build step, external images, or network access is required.

## Run locally

1. Open this folder in VS Code.
2. Install/enable the **Live Server** extension if it is not already available.
3. Right-click `index.html` and choose **Open with Live Server**.

You can also serve the folder with any static HTTP server. The game uses native ES modules, so use a local server rather than opening the page as a `file://` URL.

## How to play

Choose **Chromatic Jungle Tutorial** for a forgiving first expedition, or **Predator's Chromatic Challenge** for faster silhouettes, more rails and active camouflage eyes. Capture every silhouette before the canopy light fades. Match its pigment, point an aperture at it, and adjust focus until it resolves into a sharp image. In the challenge, aim an aperture beam at an eye to repel it, and keep moving so the eyes do not overwhelm the stage.

| Input | Action |
| --- | --- |
| A / D or ← / → | Move the selected aperture along its vine rail |
| W / S or ↑ / ↓ | Adjust iris focus |
| Q / E | Shift the selected aperture's pigment |
| Z / C | Rotate the aperture |
| Click a node | Select it |
| Click its rail | Reposition the selected node |
| Space | Pause / resume |
| R | Restart the current expedition |
| Esc | Return to the title screen |

Two nodes with the same pigment cannot touch on the same rail. A blocked move or pigment shift is rejected with a sound cue. The level HUD shows the timer, capture progress, selected node, pigment, focus, rail status, and predator warning.

## Project map

- `index.html`, `styles.css` — accessible game shell, menus, HUD, responsive layout.
- `src/main.js`, `src/game.js` — application setup, game states, simulation loop, level progression.
- `src/renderer.js` — original procedural jungle art, aperture effects, silhouettes, predators, and light.
- `src/controls.js`, `src/player.js` — keyboard, pointer, and selection input.
- `src/levels.js`, `src/rail.js`, `src/aperture.js`, `src/pigment.js` — level data and aperture/rail/pigment systems.
- `src/silhouette.js`, `src/collision.js`, `src/lighting.js`, `src/predators.js` — capture targets and gameplay rules.
- `src/hud.js`, `src/particles.js`, `src/audio.js` — interface, effects, and synthesized sound.

## Development milestones

The implementation is organized as 20 completed milestones: (1) project shell, (2) responsive canvas, (3) screen/state flow, (4) level data, (5) rail geometry, (6) aperture nodes, (7) player selection, (8) keyboard movement, (9) pointer repositioning, (10) rail collision constraints, (11) pigment shifting, (12) iris focus and rotation, (13) moving silhouettes, (14) sharp-focus capture checks, (15) light countdown, (16) predator behavior, (17) live HUD, (18) procedural jungle and particles, (19) synthesized audio and restart/progression, and (20) browser-play validation and polish.
