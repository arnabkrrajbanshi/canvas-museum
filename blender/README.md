# Blender Cycles Integration

`build_and_render.py` reconstructs **The Subhajit Museum** at 1:1 scale inside **Blender 4.0+**, mounts all 15 optimized photographs from `public/photos/` at their exact aspect ratios, builds Principled BSDF PBR materials (oak planks, Venetian plaster, travertine marble, brushed brass, glass vitrines, slate control room), and renders photorealistic **Cycles raytraced** views plus an exportable `.glb` centerpiece.

## Render Photorealistic Shots
```bash
# Main Hall (Day & Evening), Memory Wing, Control Room + friendship_monument.glb
blender --background --python blender/build_and_render.py -- --mode all --samples 48 --width 1280 --height 720

# World Treasures Hall + tutankhamun_showcase.glb
blender --background --python blender/build_world_render.py
```

### Outputs
- `public/renders/main_hall_day.jpg` — Main Hall in natural skylight GI
- `public/renders/main_hall_evening.jpg` — Main Hall in dramatic evening spotlights
- `public/renders/world_treasures.jpg` — World Treasures Hall (Golden Mask of Tutankhamun, Ashoka Lion Capital, Rosetta Stone, Ming Porcelain Vase, Fabergé Egg & masterpieces)
- `public/renders/memory_wing.jpg` — Memory Wing with Celestial Globe, Camera Relic & 2021–2022 photos
- `public/renders/control_room.jpg` — Security Control Room & 6-monitor surveillance wall
- `public/models/friendship_monument.glb` — Blender-authored GLB asset loaded automatically by `src/blenderAssets.js`
- `public/models/tutankhamun_showcase.glb` — Blender-authored Golden Mask of Tutankhamun showcase GLB

## Re-run at 4K Locally
```bash
blender --background --python blender/build_and_render.py -- --mode renders --samples 128 --width 3840 --height 2160
```
