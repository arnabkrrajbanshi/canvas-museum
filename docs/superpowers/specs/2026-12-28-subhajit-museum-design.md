# The Subhajit Museum — Design Document

**Date:** 2026-12-28  
**Project:** `canvas-museum` (empty repo; greenfield build)  
**Scope size:** Full project (single static 3D web application)

## 1. Intent & Why

A public, shareable interactive 3D museum website dedicated to **Subhajit**. Anyone who opens the link steps into the museum as the main character—a visitor exploring connected gallery rooms filled with sculptural artifacts, strolling crowds of fellow visitors, **15 real friendship photographs (2020–2022)** hung as aspect-accurate framed wall canvases, and a **Security Control Room** with live CCTV surveillance monitors covering every room.

No login, accounts, or backend server are required so anyone can open and enjoy the museum immediately.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Walkable real-time 3D museum with 3 connected spaces: **Main Hall (2020 & School Days)**, **Memory Wing (2021–2022)**, and **Security Control Room**.
- Visitor is the main character with smooth **1st-person ↔ 3rd-person POV toggle** (`V` key or HUD button), showing an animated visitor avatar in 3rd person.
- All **15 provided photos** EXIF-normalized, resized for fast WebGL loading, and hung on walls in museum frames matching each photo's exact aspect ratio, paired with brass plaques and ceiling spotlights.
- Click/tap any canvas or artifact pedestal to inspect it closely (high-res lightbox for photos; plaque card for artifacts and the Subhajit dedication podium).
- **8 autonomous AI visitors** with distinct appearances walking smoothly between exhibits, passing through the archway, stopping to admire artworks, and avoiding walls/pedestals.
- **Security Control Room** housing a 6-screen live CCTV monitor wall (`WebGLRenderTarget` feeds from physical ceiling-mounted dome cameras across all rooms), a live floorplan radar screen showing moving visitor/player dots, an operator console, and an interactive fullscreen CCTV surveillance deck with PTZ pan/tilt/zoom and camera filter modes.
- Smooth performance on desktop and mobile/touch devices (virtual joystick + look drag fallback, mouse-drag + optional pointer lock on desktop, quick room jump controls).

### Non-Goals
- Real-time multiplayer WebSockets or user accounts/authentication (AI visitors populate the museum reliably with zero server cost).
- Cloud database / persistent guestbook backend (dedication note is presented as a curated tribute plaque).
- Heavy game-engine runtime (Unity/Godot WebGL) or paid asset pipelines.

### Anti-Goals
- Stretched, cropped, or upside-down photo canvases.
- Sluggish frame rates from rendering 6 full-resolution CCTV cameras every frame (use round-robin low-res render targets so the main view stays smooth).
- Cluttered HUD dashboards or purple-on-dark cliché aesthetics obscuring the 3D gallery.
- Camera clipping through walls in 3rd-person view or pointer-lock traps that break mouse-drag/trackpad usability.

## 3. Constraints
- Static frontend deployed/run via Vite (no backend runtime required).
- Original uploaded images total ~7.1 MB (`FB_IMG_1593766888178.jpg` through `Snapchat-1799343943.jpg`, including mixed 4:3, 3:4, 16:9, and tall 656×1353 ratios). Images will be copied into `public/photos/`, EXIF-transposed, and optimized (e.g., max 1280px long edge for crisp lightbox + 1024px/768px WebGL texture quality, JPEG q85) while keeping aspect ratios exact.
- Self-contained procedural 3D architecture, textures (wood/travertine/plaster/slate via procedural HTML5 canvas textures), avatars, and artifacts—zero broken external texture/model URLs.
- Works both on desktop keyboards/mice and touch/narrow viewports.

## 4. Approaches Considered

| Approach | Summary | Trade-off |
|---|---|---|
| **1. Three.js + Vite 3D Museum (Selected)** | Walkable real-time 3D museum with procedural rooms, artifacts, animated AI visitors, 1P/3P POV toggle, and live `WebGLRenderTarget` CCTV wall. | Best immersion and matches every requested feature with zero backend cost; requires disciplined texture optimization and round-robin CCTV rendering. |
| **2. 2D Isometric / Top-Down HTML5 Canvas** | Illustrated floor plan with a tiny top-down sprite and photo popups. | Lightweight and fast, but cannot deliver true 1st-person ↔ 3rd-person POV or realistic wall-mounted canvas galleries. |
| **3. Multiplayer WebSocket Server / Game Engine Export** | Live multi-user networking or Unity/Godot WebGL build. | Adds hosting/server maintenance, slow initial download, and unnecessary complexity for a shareable tribute site. |

**Why Approach 1:** It delivers the authentic first-person/third-person museum experience, live surveillance feeds, and shareable static-site simplicity the user wanted.

## 5. Spatial Architecture & Coordinate Plan

World scale: `1 unit = 1 meter`, `+Y` up, gallery ceiling `5.0m`, control room ceiling `3.6m`.

```
  z = -8   ┌──────────────────────┐        ┌────────────────────┐
           │   MAIN HALL (2020)   │        │ MEMORY WING (21-22)│
           │   x: -10..10         │archway │ x: 10.8..28.8      │
           │   8 canvases         │◄──────►│ 7 canvases         │
           │   Monument & plaque  │ z:-2..2│ Camera relic, globe│
           │   4 pedestals, bench │        │ Lantern, vinyl, etc│
  z = +8   └───────┬──────┬───────┘        └───┬──────┬─────────┘
             glass │ door │  glass   wall  glass│ door │ glass
  z = +8.8         └──────┴───────┬────────┬────┴──────┘
                                  │CONTROL │  x: 3.4..17.4
                                  │  ROOM  │  z: 8.8..16.8
                                  │6 CCTV  │  Dark slate, console,
                                  │screens │  live radar map
  z = +16.8                       └────────┘
```

- **Main Hall (`x: -10..10, z: -8..8`, height `5.0m`)**
  - Warm architectural cream plaster walls, herringbone/plank pale oak gallery floor, travertine wainscoting, recessed skylight diffuser panels, brass track spotlights.
  - Spawn at `(0, 0, 4.4)` facing North (`-Z`) toward the **Hero Dedication Wall** (`THE SUBHAJIT MUSEUM`) and **The Friendship Monument** centerpiece pedestal at `(0, 0, -2.4)`.
  - Wide archway to Memory Wing at `x: 10..10.8, z: -2.2..2.2, height: 3.6m` with overhead lintel signage.
  - Glass-paneled **Security Control Room** door at `x: 5.5..8.0, z: 8.0..8.8` with flanking interior observation windows so visitors see the glowing surveillance wall from the hall.
- **Memory Wing (`x: 10.8..28.8, z: -8..8`, height `5.0m`)**
  - Matching warm gallery shell with slightly richer charcoal/walnut trim accents to distinguish the 2021–2022 wing and highlight evening/outing photos.
  - Glass-paneled **Security Control Room** door at `x: 13.0..15.5, z: 8.0..8.8` with flanking observation window.
  - Centerpiece **Celestial Memory Globe** at `(19.8, 0, 0)`.
- **Security Control Room (`x: 3.4..17.4, z: 8.8..16.8`, height `3.6m`)**
  - Cool brushed slate walls (`#1e232a`), dark raised-tile floor, recessed cool-teal/amber linear accent strips.
  - **6-Screen Live CCTV Monitor Wall** mounted along `z = 16.45` (3 columns × 2 rows, each screen ~`2.7m × 1.6m` in dark aluminum bezel with camera ID strip & blinking `REC` LED).
  - **Operator Console Desk** at `z = 13.6` with dual angled mini-monitors (one showing a **live 2D Canvas Floorplan Radar** tracking the player + 8 AI visitors), keyboard/trackball props, swivel chair, and server rack cabinet.

## 6. Photo Curating & Wall Placement (All 15 Photos)

Every canvas uses a layered procedural museum frame (matte backing + beveled dark walnut or brushed brass molding + subtle drop shadow + brass wall plaque + dedicated ceiling spotlight). Frame size preserves the exact image aspect ratio.

### Main Hall — Early Days & 2020 (8 canvases)
1. `IMG-20220730-WA0017.jpg` (720×521, landscape) — *"School Days Crew"* (School uniforms & bicycles)
2. `FB_IMG_1593766888178.jpg` (712×534, landscape) — *"Green Lights"* (July 2020)
3. `IMG_20200815_135047.jpg` (2000×1500, landscape) — *"Bridge Outing"* (Aug 15, 2020)
4. `IMG_20200815_154214.jpg` (1500×2000, portrait) — *"Riverfront Trio"* (Aug 15, 2020)
5. `IMG_20200815_154234.jpg` (1500×2000, portrait) — *"Horizon Gaze"* (Aug 15, 2020)
6. `IMG_20201023_154951.jpg` (2000×1500, landscape) — *"Festive Gathering"* (Oct 23, 2020)
7. `IMG_20201109_085609.jpg` (2000×1500, landscape) — *"Morning Bench"* (Nov 9, 2020)
8. `IMG_20201114_061304.jpg` (1500×2000, portrait) — *"Checking the Shot"* (Nov 14, 2020)

### Memory Wing — Outings & Nights 2021–2022 (7 canvases)
9. `IMG_20210101_164619.jpg` (2000×1500, landscape) — *"New Year Under the Bridge"* (Jan 1, 2021)
10. `IMG_20211105_154332.jpg` (1500×2000, portrait) — *"Framed in the Corridor"* (Nov 5, 2021)
11. `IMG_20211213_202711.jpg` (2000×1125, wide 16:9) — *"Winter Evening Squad"* (Dec 13, 2021)
12. `IMG_20220415_145440.jpg` (2000×1500, landscape) — *"Savin Kingdom Gate"* (Apr 15, 2022)
13. `IMG_20220602_173121.jpg` (1500×2000, portrait) — *"Through the Viewfinder"* (Jun 2, 2022) — paired next to the Vintage Camera Relic vitrine
14. `IMG_20220604_201342.jpg` (2000×1500, landscape) — *"Under the Floodlights"* (Jun 4, 2022)
15. `Snapchat-1799343943.jpg` (656×1353, tall portrait) — *"Indoors Snapshot"* (Memory Wing portrait bay)

*(Builder call: titles are descriptive, neutral labels derived solely from visible content and filename dates; no invented stories or names beyond Subhajit.)*

## 7. Artifacts & Furniture
All pedestals use fluted travertine/marble plinths, subtle floor shadow discs, brass caption plaques, and glass display vitrines where appropriate.

- **Main Hall:**
  - *The Friendship Monument* (centerpiece): interlocking brushed-bronze rings orbiting a warm luminous globe.
  - *The Wayfinder Armillary* (glass vitrine): tilted brass celestial rings.
  - *Chronicle Monolith*: stacked obsidian & brass kinetic sculpture.
  - *Moments Kept Hourglass* (glass vitrine): brass double-bulb hourglass.
  - *Subhajit Dedication Podium* (near spawn): interactive brass lectern opening a clean tribute card dedicated to Subhajit.
  - Two oak & brass gallery benches.
- **Memory Wing:**
  - *Vintage DSLR Camera Relic* (glass vitrine): detailed procedural camera body, lens rings, coated glass element, and top dial.
  - *Celestial Memory Globe* (centerpiece): slowly rotating translucent globe with brass meridian rings.
  - *Night Beacon Lantern*: geometric brass & frosted-glass lantern echoing the night field photo.
  - *Vinyl & Turntable Display*: matte vinyl record on walnut/brass stand.
  - *Savin Arch Trophy*: sculptural miniature arch on slate base.
  - Two oak & brass gallery benches.
- **Control Room:**
  - 6-monitor CCTV wall, operator console desk with dual mini-displays (radar + diagnostics), swivel chair, wall-mounted security rack cabinet, and corner exit sign.

## 8. Player Character, POV Toggle & Controls
- **Avatar:** Stylized articulated 3D visitor (head, hair, jacket/shirt in visitor-chosen accent color, pants, shoes, small crossbody bag/backpack, smooth sinusoidal walk cycle). Player can customize accent color and optional visitor name on the arrival card (defaults immediately to `"Visitor"`).
- **1st-Person View (1P):** Camera at eye height `1.62m`, player avatar hidden to avoid clipping, gentle walking bob, `WASD`/Arrows movement, click-and-drag look + optional Pointer Lock toggle (`L` or button).
- **3rd-Person View (3P):** Smoothly damped over-the-shoulder/chase camera (`3.6m` behind, `1.95m` up) with ray/AABB pullback against room walls so it never clips outside. Avatar faces travel direction.
- **POV Toggle:** Instant smooth eased transition via **`V`** key or crisp HUD toggle pill (`1st Person` / `3rd Person`).
- **Quick Room Navigation:** Subtle room chips (`Main Hall`, `Memory Wing`, `Control Room`) teleport safely inside each room doorway for instant exploration.
- **Touch / Mobile:** Responsive virtual thumbstick (left) and drag-to-look (right) automatically shown on touch-capable/narrow viewports.
- **Collision:** Simple, bulletproof AABB containment built directly from the exact same wall/door/pedestal geometry definitions used to render the rooms (single source of truth).

## 9. AI Visitors
- **8 distinct visitors** dressed in varied harmonious outfits, hair colors/styles, and accessories (scarf, cap, bag).
- Shared waypoint graph covering Main Hall, archway transition, Memory Wing, and briefly outside the Control Room observation windows.
- Each visitor alternates between smoothly steering along collision-safe routes (`walking`) and pausing in front of random canvases or artifacts (`admiring`, turning to face the exhibit with subtle idle motion for 4–8 seconds).
- Soft pairwise separation prevents overlapping/stacking.

## 10. Live CCTV Surveillance System
- **6 physical ceiling-mounted dome cameras** with blinking red indicator LEDs visible in the rooms:
  - `CAM-01`: Main Hall Entrance (NW corner → SE)
  - `CAM-02`: Main Hall Center (NE corner → SW)
  - `CAM-03`: Gallery Archway (above junction watching cross-room traffic)
  - `CAM-04`: Memory Wing North (NW corner → SE toward camera relic & walls)
  - `CAM-05`: Memory Wing Night Wall (SE corner → NW toward globe & floodlight photo)
  - `CAM-06`: Control Room Interior (corner meta camera showing operator & monitor wall)
- **Rendering Strategy:** Round-robin `WebGLRenderTarget` array (`320×200` each). Every animation frame renders **1** CCTV camera (updating every monitor ~10 times/sec at 60fps while keeping draw overhead minimal). Hides the CCTV screen meshes during the Control Room camera pass to avoid feedback artifacts.
- **Surveillance Shader:** Custom GLSL `ShaderMaterial` adds subtle scanlines, desaturated/cool CCTV contrast grading (plus optional Night Vision green or Color modes in the fullscreen deck), subtle vignette, and moving faint static grain, paired with crisp 2D canvas overlay headers (`CAM-XX • ROOM • LIVE • timestamp`).
- **Interactive CCTV Deck Overlay:** Triggered by clicking any monitor screen, pressing `E` near the console, or tapping the `CCTV` button inside the Control Room (or from the room bar). Offers:
  - Switch between **6-Cam Grid** and **Single Focused Cam** (`1`–`6` keys).
  - Live **PTZ Controls** (Pan, Tilt, Zoom sliders/buttons) that physically rotate/zoom the corresponding camera in the 3D scene!
  - Feed mode switcher: `Standard`, `B&W Security`, `Night Vision`.
  - Live room occupancy counters (`Main Hall`, `Memory Wing`, `Control Room`, `Total Visitors`).

## 11. Lighting Modes, Audio & UI Polish
- **Lighting Modes:** `Gallery Day` (default — warm sunlit skylights, soft cream bounce light, brass track spotlights) and `Evening Spotlight` (dramatic low-ambient museum with vivid warm canvas spotlights, glowing lantern/monument core, and dramatic Control Room contrast).
- **Audio (muted by default):** Optional procedural Web Audio soft museum ambiance + quiet footstep ticks + crisp CCTV relay click when switching cameras.
- **HUD & Arrival Screen:**
  - Minimal frosted warm-alabaster / charcoal gallery chips; typography uses **Cormorant Garamond** (serif display/plaques) + **Inter** (clean UI).
  - Full-bleed live 3D museum visible behind the arrival overlay (*"The Subhajit Museum — Dedicated to Friendship & Memories"* + visitor accent color dots + **Enter Museum** button).
  - Toggleable compact **Floorplan Minimap** in bottom-right showing live dots for player + 8 visitors.
  - Photo Lightbox supports Previous/Next browsing through all 15 photos, zoom/fit display, keyboard arrows, and Escape to close.

## 12. Decisions Left to the Builder
- Exact file/module breakdown inside `src/` (suggested clean split: `config.js`, `museumLayout.js`, `textures.js`, `photosData.js`, `museumBuilder.js`, `artifacts.js`, `avatars.js`, `visitorsAI.js`, `cctvSystem.js`, `controls.js`, `audio.js`, `ui.js`, `main.js`).
- Exact procedural texture patterns (oak plank grain, travertine veins, plaster speckle, slate tiles).
- Fine tuning of spotlight cone angles, camera FOV, AI walk speed, and mobile joystick deadzone.
- Optimizing image build script (one-time Python PIL preprocessing into `public/photos/`).
- **Resolved review calls (proceeding on "continue the project"):**
  - All 15 optimized photos are stored in `public/photos/` in the local project (not pushed to GitHub until requested).
  - Vite uses `base: './'` and relative `./photos/...` URLs so the built `dist/` bundle runs on any host or subpath.
  - Subhajit dedication plaque uses simple copy (*"Dedicated to Subhajit — Friendship & Memories"*) isolated in `src/config.js` for effortless future customization; no sender name or stories invented.

## 13. Verification Plan
- `npm run build` completes cleanly with zero errors.
- Automated Playwright / headless browser smoke check or built-in browser subagent inspection confirming:
  - Arrival overlay renders cleanly and enters the live 3D museum.
  - All 15 photo textures load with HTTP 200 and zero console/WebGL errors.
  - 1P ↔ 3P POV toggle works and renders the visitor avatar in 3P.
  - All 3 rooms (Main Hall, Memory Wing, Control Room) are reachable with correct lighting and framing.
  - CCTV monitor wall renders live animated feeds and fullscreen CCTV Deck PTZ/filter/switching work smoothly.
  - Photo lightbox and artifact plaque modals open and close cleanly.
