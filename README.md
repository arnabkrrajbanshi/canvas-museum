# The Subhajit Museum

An interactive 3D and **Blender Cycles raytraced** memory museum dedicated to **Subhajit** — built with Three.js, Vite, and Blender 4.0+.

**Live site:** https://arnabkrrajbanshi.github.io/canvas-museum/

## Features
- **Four connected 3D rooms:** Main Hall (Subhajit Hall — Early Days & 2020), **World Treasures Hall** (Global Heritage on Calacatta marble), Memory Wing (2021–2022), and a glass-walled Security Control Room.
- **19 framed wall canvases:** All 15 personal friendship photographs at their exact aspect ratios plus 4 ornate gold-framed world masterpiece studies (*La Gioconda Study*, *Nocturnal Sky Study*, *The Great Wave Study*, *Pearl Earring Study*) with plaques, wall-wash lighting, and a full-resolution lightbox (`Prev`/`Next`).
- **7 World-Famous 3D Artifacts:** *Golden Mask of Tutankhamun* (centerpiece showcase), *The Rosetta Stone*, *Ashoka Lion Capital (Sarnath, India)*, *Imperial Ming Porcelain Vase*, *Imperial Fabergé Coronation Egg*, *Antikythera Mechanism* (animated bronze gears), and a *Classical Carrara Marble Bust* — alongside the Subhajit Hall & Memory Wing sculptures and tufted leather benches.
- **Photorealistic Raytraced Renders (Blender Cycles):** Press **`R`** or click **Renders** to browse 5 path-traced Blender Cycles gallery shots (`Main Hall · Day`, `Main Hall · Evening`, `World Treasures`, `Memory Wing`, `Control Room`) with an interactive **Day / Evening comparison slider** and full-res download.
- **Real-time PBR & IBL reflections:** Museum skylight environment reflections (`PMREMGenerator`), herringbone French oak parquet, Calacatta veined marble, Venetian limewash plaster bump maps, AO perimeter coves, volumetric skylight beams, and floating golden dust motes.
- **Blender GLTF Pipeline:** [`blender/build_and_render.py`](blender/build_and_render.py) and [`blender/build_world_render.py`](blender/build_world_render.py) reconstruct the museum in Blender 4.0+, render Cycles shots, and export `public/models/friendship_monument.glb` (loaded gracefully via `GLTFLoader` in [`src/blenderAssets.js`](src/blenderAssets.js)) plus `public/models/tutankhamun_showcase.glb`.
- **Visitors are the main character (no passkey needed):** Freely enter the museum with an optional display name and jacket color, walk with `WASD`/Arrows (`Shift` to move faster, drag to look, `L` for pointer lock, virtual joystick on touch screens), and press **`V`** to toggle between **3rd-Person** and **1st-Person** view.
- **Lively crowd & Live CCTV Control Room:** 12 sculpted AI visitors (10 roaming guests including photographers and patrolling `Guard Sen`, plus 2 seated guests relaxing on benches), 6 ceiling-mounted dome cameras (`CAM-01`–`CAM-06`), fullscreen **CCTV Deck** (`C`) with **PTZ pan/tilt/zoom**, **Color / B&W / Night Vision** filters, and live 4-wing floorplan radar.
- **Compatible with every device:** Adaptive dynamic resolution (`Auto` / `High` / `Smooth` / `Eco`), static baked shadows, proximity/focus CCTV throttling, `100dvh` + `safe-area-inset-*` mobile support, `prefers-reduced-motion`, frame-rate-independent motion (30–120Hz), and automatic fallback to the Blender Cycles Render Gallery if WebGL is unavailable.

## Customization
Edit [`src/config.js`](src/config.js) to update the museum title, Subhajit dedication plaque wording, or visitor jacket colors.

## Blender Integration
See [`blender/README.md`](blender/README.md) to re-render the main halls or World Treasures Hall at 4K or export additional `.glb` models.

## Local Development & Deployment
```bash
npm install
npm run dev
npm run build
```
Pushes to `main` automatically build `dist/` and publish to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
