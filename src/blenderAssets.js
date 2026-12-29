import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Loads optional Blender-authored .glb assets exported via blender/build_and_render.py.
// Gracefully falls back to the built-in procedural museum geometry if absent or offline.
export function loadBlenderAsset(url, options = {}) {
  return new Promise((resolve) => {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = Boolean(options.castShadow);
            obj.receiveShadow = options.receiveShadow !== false;
            if (obj.material) {
              obj.material.envMapIntensity = options.envMapIntensity ?? 1.15;
            }
          }
        });
        resolve(root);
      },
      undefined,
      () => resolve(null) // Graceful silent fallback on any network/missing-file error
    );
  });
}

// Catalog of real Blender Cycles raytraced renders bundled in public/renders/
export const RAYTRACED_RENDERS = [
  {
    id: 'main_hall_day',
    title: 'Main Hall — Daylight Skylights',
    subtitle: 'Blender Cycles · Path-Traced GI & AgX Tone Mapping',
    src: './renders/main_hall_day.jpg',
    room: 'Main Hall · 2020 & School Days',
    notes: 'Soft natural skylight bounce, oak plank reflections, brushed-bronze Friendship Monument, and warm spotlighted friendship photographs.'
  },
  {
    id: 'main_hall_evening',
    title: 'Main Hall — Evening Spotlights',
    subtitle: 'Blender Cycles · Focused Gallery Track Lighting',
    src: './renders/main_hall_evening.jpg',
    room: 'Main Hall · After Hours',
    notes: 'Dramatic low-ambient evening mood highlighting the luminous Friendship Monument core and dedicated gallery spotlights.'
  },
  {
    id: 'memory_wing',
    title: 'Memory Wing — Outings & Nights',
    subtitle: 'Blender Cycles · 2021–2022 Exhibition Hall',
    src: './renders/memory_wing.jpg',
    room: 'Memory Wing · 2021–2022',
    notes: 'Celestial Memory Globe, glass Camera Relic vitrine, glowing Night Beacon lantern, and warm walnut flooring.'
  },
  {
    id: 'control_room',
    title: 'Security Control Room',
    subtitle: 'Blender Cycles · Surveillance Monitor Wall',
    src: './renders/control_room.jpg',
    room: 'Control Room · CCTV Deck',
    notes: 'Cool architectural slate shell, teal cove lighting, operator console, and 6 illuminated surveillance screens.'
  }
];
