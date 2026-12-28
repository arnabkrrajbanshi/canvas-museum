# The Subhajit Museum

An interactive 3D memory museum dedicated to **Subhajit** — built with Three.js and Vite.

**Live site:** https://arnabkrrajbanshi.github.io/canvas-museum/

## Features
- **Three connected 3D rooms:** Main Hall (2020 & School Days), Memory Wing (2021–2022), and a glass-walled Security Control Room.
- **15 framed wall canvases:** All friendship photographs optimized and mounted at their exact aspect ratios with plaques, wall-wash lighting, and a full-resolution lightbox (`Prev`/`Next`).
- **Visitors are the main character:** Choose a visitor name and jacket color on arrival, walk with `WASD`/Arrows (`Shift` to move faster, drag to look, `L` for pointer lock, virtual joystick on touch screens), and press **`V`** to toggle between **3rd-Person** and **1st-Person** view.
- **Autonomous AI crowd:** 8 distinct visitors stroll between galleries through the archway and pause to admire exhibits.
- **Live CCTV Security Control Room:** 6 ceiling-mounted dome cameras (`CAM-01`–`CAM-06`) stream live feeds to the monitor wall and a fullscreen **CCTV Deck** (`C`) with room occupancy counts, single-camera **PTZ pan/tilt/zoom**, and **Color / B&W / Night Vision** modes, plus a live floorplan radar desk display.
- **Smooth on any device:** Static baked shadows, lightweight wall-wash lighting, proximity/focus CCTV throttling, adaptive dynamic resolution (`Auto` / `High` / `Smooth` / `Eco`), and frame-rate-independent animations.

## Customization
Edit [`src/config.js`](src/config.js) to update the museum title, Subhajit dedication plaque wording, or visitor jacket colors.

## Local Development
```bash
npm install
npm run dev
```

## Build & Deployment
```bash
npm run build
npm run preview
```
Pushes to `main` automatically build `dist/` and publish to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
