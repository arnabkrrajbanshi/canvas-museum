import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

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
            if (obj.material) obj.material.envMapIntensity = options.envMapIntensity ?? 1.25;
          }
        });
        resolve(root);
      },
      undefined,
      () => resolve(null)
    );
  });
}

export const RAYTRACED_RENDERS = [
  {
    id: 'main_hall_day',
    title: 'Main Hall — Daylight Skylights',
    subtitle: 'Blender Cycles · Path-Traced GI & AgX Tone Mapping',
    src: './renders/main_hall_day.jpg',
    room: 'Main Hall · Subhajit Hall',
    notes: 'Soft natural skylight bounce, herringbone oak reflections, brushed-bronze Friendship Monument, and spotlighted friendship photos.'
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
    id: 'world_treasures',
    title: 'World Treasures Hall',
    subtitle: 'Blender Cycles · Golden Mask of Tutankhamun & Icons',
    src: './renders/world_treasures.jpg',
    room: 'World Treasures Hall · Global Heritage',
    notes: 'Raytraced Calacatta marble floor, golden Tutankhamun showcase, Ashoka Lion Capital, Rosetta Stone, Ming Porcelain Vase, Fabergé Egg & masterpieces.'
  },
  {
    id: 'memory_wing',
    title: 'Memory Wing — Outings & Nights',
    subtitle: 'Blender Cycles · 2021–2022 Exhibition Hall',
    src: './renders/memory_wing.jpg',
    room: 'Memory Wing · 2021–2022',
    notes: 'Celestial Memory Globe, glass Camera Relic vitrine, glowing Night Beacon lantern, and smoked walnut parquet flooring.'
  },
  {
    id: 'control_room',
    title: 'Security Control Room',
    subtitle: 'Blender Cycles · 6-Monitor Surveillance Deck',
    src: './renders/control_room.jpg',
    room: 'Control Room · CCTV Deck',
    notes: 'Cool architectural slate shell, teal cove lighting, operator console, and illuminated surveillance wall reflecting on the floor.'
  }
];
