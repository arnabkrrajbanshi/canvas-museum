# The Subhajit Museum

An interactive 3D and **Blender Cycles raytraced** memory museum dedicated to **Subhajit** — built with Three.js, Vite, and Blender 4.0+.

**Live site:** https://arnabkrrajbanshi.github.io/canvas-museum/

## Features
- **Three connected 3D rooms:** Main Hall (2020 & School Days), Memory Wing (2021–2022), and a glass-walled Security Control Room.
- **15 framed wall canvases:** All friendship photographs optimized and mounted at their exact aspect ratios with plaques, wall-wash lighting, and a full-resolution lightbox (`Prev`/`Next`).
- **Photorealistic Raytraced Renders (Blender Cycles):** Press **`R`** or click **Renders** to view real path-traced Blender Cycles gallery shots (`Main Hall · Day`, `Main Hall · Evening`, `Memory Wing`, `Control Room`) with an interactive **Day / Evening comparison slider** and full-res download.
- **Real-time PBR & IBL reflections:** Museum skylight environment reflections (`PMREMGenerator`), procedural oak roughness/bump maps, Venetian plaster bump maps, and grounded Ambient Occlusion floor coves.
- **Blender GLTF Pipeline:** [`blender/build_and_render.py`](blender/build_and_render.py) reconstructs the museum 1:1 in Blender 4.0+, renders Cycles shots, and exports `public/models/friendship_monument.glb` (loaded gracefully via `GLTFLoader` in [`src/blenderAssets.js`](src/blenderAssets.js)).
- **Visitors are the main character:** Choose an optional display name and jacket color on arrival, walk with `WASD`/Arrows (`Shift` to move faster, drag to look, `L` for pointer lock, virtual joystick on touch screens), and press **`V`** to toggle between **3rd-Person** and **1st-Person** view.
- **Autonomous AI crowd & Live CCTV Control Room:** 8 strolling visitors, 6 ceiling-mounted dome cameras (`CAM-01`–`CAM-06`), fullscreen **CCTV Deck** (`C`) with **PTZ pan/tilt/zoom**, **Color / B&W / Night Vision** filters, and live floorplan radar.
- **Compatible with every device:** Adaptive dynamic resolution (`Auto` / `High` / `Smooth` / `Eco`), static baked shadows, proximity/focus CCTV throttling, `safe-area-inset-*` notched phone support, `prefers-reduced-motion`, frame-rate-independent motion (30–120Hz), and automatic fallback to the Blender Cycles Render Gallery if WebGL is unavailable.

## Customization
Edit [`src/config.js`](src/config.js) to update the museum title, Subhajit dedication plaque wording, or visitor jacket colors.

## Blender Integration
See [`blender/README.md`](blender/README.md) to re-render at 4K or export additional `.glb` models.

## Local Development & Deployment
```bash
npm install
npm run dev
npm run build
```
Pushes to `main` automatically build `dist/` and publish to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
