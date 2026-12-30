// Single source of truth for The Subhajit Museum v2 (4 connected architectural spaces):
// 1. Main Hall (Subhajit Hall · 2020 & School Days)
// 2. World Treasures Hall (Global Heritage & Masterpieces)
// 3. Memory Wing (Outings & Nights · 2021–2022)
// 4. Security Control Room (Live 6-Cam CCTV Surveillance Deck)

export const ROOMS = {
  main: {
    id: 'main',
    name: 'Main Hall',
    sub: 'Subhajit Hall · 2020 & Early Days',
    minX: -10, maxX: 10,
    minZ: -8, maxZ: 8,
    height: 5.4,
    spawn: { x: 0, z: 4.8, yaw: 0 }
  },
  treasures: {
    id: 'treasures',
    name: 'World Treasures',
    sub: 'Global Icons & Masterpieces',
    minX: 10.8, maxX: 30.8,
    minZ: -8, maxZ: 8,
    height: 5.8,
    spawn: { x: 14.1, z: 0.7, yaw: -Math.PI / 2 + 0.08 }
  },
  wing: {
    id: 'wing',
    name: 'Memory Wing',
    sub: 'Outings & Nights · 2021–2022',
    minX: 31.6, maxX: 49.6,
    minZ: -8, maxZ: 8,
    height: 5.4,
    spawn: { x: 34.9, z: 0.7, yaw: -Math.PI / 2 + 0.08 }
  },
  control: {
    id: 'control',
    name: 'Control Room',
    sub: 'Live CCTV Surveillance Deck',
    minX: 3.4, maxX: 21.4,
    minZ: 8.8, maxZ: 17.0,
    height: 3.8,
    spawn: { x: 12.4, z: 11.55, yaw: Math.PI }
  }
};

export const WALL_THICKNESS = 0.8;

export const OPENINGS = {
  // Grand Archway: Main Hall <-> World Treasures Hall
  archMainTreasures: { x1: 10.0, x2: 10.8, zMin: -2.4, zMax: 2.4, height: 3.9 },
  // Grand Archway: World Treasures Hall <-> Memory Wing
  archTreasuresWing: { x1: 30.8, x2: 31.6, zMin: -2.4, zMax: 2.4, height: 3.9 },
  // Security Control Room doors & glass observation windows (z = 8.0..8.8)
  mainToControlDoor: { xMin: 5.4, xMax: 7.8, z1: 8.0, z2: 8.8, height: 2.95 },
  treasuresToControlDoor: { xMin: 15.6, xMax: 18.0, z1: 8.0, z2: 8.8, height: 2.95 },
  winMainLeft: { xMin: 3.8, xMax: 5.1, yBottom: 1.0, yTop: 2.95 },
  winMainRight: { xMin: 8.1, xMax: 9.6, yBottom: 1.0, yTop: 2.95 },
  winTreasuresLeft: { xMin: 11.4, xMax: 15.2, yBottom: 1.0, yTop: 2.95 },
  winTreasuresRight: { xMin: 18.4, xMax: 20.9, yBottom: 1.0, yTop: 2.95 }
};

// Solid collision footprints (pedestals, benches, planters, operator console)
export const OBSTACLES = [
  // Main Hall
  { id: 'friendship-monument', minX: -1.5, maxX: 1.5, minZ: -3.9, maxZ: -0.9 },
  { id: 'armillary-pedestal', minX: -5.9, maxX: -4.5, minZ: -4.2, maxZ: -2.8 },
  { id: 'monolith-pedestal', minX: 4.5, maxX: 5.9, minZ: -4.2, maxZ: -2.8 },
  { id: 'hourglass-pedestal', minX: -5.9, maxX: -4.5, minZ: 2.1, maxZ: 3.5 },
  { id: 'dedication-podium', minX: -3.05, maxX: -1.95, minZ: 4.0, maxZ: 5.1 },
  { id: 'main-bench-w', minX: -4.1, maxX: -1.6, minZ: 0.75, maxZ: 1.75 },
  { id: 'main-bench-e', minX: 1.6, maxX: 4.1, minZ: 0.75, maxZ: 1.75 },
  { id: 'main-plant-nw', minX: -9.85, maxX: -7.9, minZ: -7.85, maxZ: -5.9 },
  { id: 'main-plant-sw', minX: -9.85, maxX: -7.9, minZ: 5.9, maxZ: 7.85 },

  // World Treasures Hall
  { id: 'tut-mask-showcase', minX: 19.3, maxX: 22.3, minZ: -1.5, maxZ: 1.5 },
  { id: 'rosetta-stone', minX: 14.5, maxX: 16.0, minZ: -4.5, maxZ: -3.1 },
  { id: 'ashoka-capital', minX: 25.5, maxX: 27.1, minZ: -4.6, maxZ: -3.0 },
  { id: 'ming-vase', minX: 14.5, maxX: 15.9, minZ: 3.1, maxZ: 4.5 },
  { id: 'faberge-egg', minX: 25.6, maxX: 27.0, minZ: 3.1, maxZ: 4.5 },
  { id: 'antikythera', minX: 20.1, maxX: 21.5, minZ: -6.5, maxZ: -5.1 },
  { id: 'marble-bust', minX: 20.1, maxX: 21.5, minZ: 5.1, maxZ: 6.5 },
  { id: 'wt-bench-n', minX: 19.5, maxX: 22.1, minZ: -4.05, maxZ: -3.15 },
  { id: 'wt-bench-s', minX: 19.5, maxX: 22.1, minZ: 3.15, maxZ: 4.05 },

  // Memory Wing
  { id: 'memory-globe', minX: 39.2, maxX: 42.0, minZ: -1.4, maxZ: 1.4 },
  { id: 'camera-relic', minX: 35.1, maxX: 36.5, minZ: -4.7, maxZ: -3.3 },
  { id: 'night-beacon', minX: 44.4, maxX: 45.8, minZ: 2.4, maxZ: 3.8 },
  { id: 'vinyl-display', minX: 44.4, maxX: 45.8, minZ: -4.7, maxZ: -3.3 },
  { id: 'savin-arch', minX: 35.1, maxX: 36.5, minZ: 2.4, maxZ: 3.8 },
  { id: 'wing-bench-n', minX: 39.3, maxX: 41.9, minZ: -4.5, maxZ: -3.6 },
  { id: 'wing-bench-s', minX: 39.3, maxX: 41.9, minZ: 3.6, maxZ: 4.5 },
  { id: 'wing-plant-ne', minX: 47.5, maxX: 49.45, minZ: -7.85, maxZ: -5.9 },
  { id: 'wing-plant-se', minX: 47.5, maxX: 49.45, minZ: 5.9, maxZ: 7.85 },

  // Control Room
  { id: 'console-desk', minX: 7.2, maxX: 17.6, minZ: 13.0, maxZ: 14.3 },
  { id: 'server-rack', minX: 3.7, maxX: 4.8, minZ: 11.2, maxZ: 14.8 },
  { id: 'control-chair', minX: 11.9, maxX: 12.9, minZ: 12.15, maxZ: 13.15 }
];

// Walkable zones (union of rooms + grand archways + security doors)
export const WALKABLE_RECTS = [
  { minX: -9.95, maxX: 9.95, minZ: -7.95, maxZ: 7.95 },          // Main Hall
  { minX: 9.8, maxX: 11.0, minZ: -2.25, maxZ: 2.25 },            // Archway 1
  { minX: 10.85, maxX: 30.75, minZ: -7.95, maxZ: 7.95 },         // World Treasures
  { minX: 30.6, maxX: 31.8, minZ: -2.25, maxZ: 2.25 },           // Archway 2
  { minX: 31.65, maxX: 49.55, minZ: -7.95, maxZ: 7.95 },         // Memory Wing
  { minX: 5.55, maxX: 7.65, minZ: 7.8, maxZ: 9.0 },              // Security door 1
  { minX: 15.75, maxX: 17.85, minZ: 7.8, maxZ: 9.0 },            // Security door 2
  { minX: 3.45, maxX: 21.35, minZ: 8.85, maxZ: 16.95 }           // Control Room
];

export function getRoomAt(x, z) {
  if (z >= 8.4) return ROOMS.control;
  if (x >= 31.2) return ROOMS.wing;
  if (x >= 10.4) return ROOMS.treasures;
  return ROOMS.main;
}

export function isPositionWalkable(x, z, r = 0.36) {
  let inRect = false;
  for (const rect of WALKABLE_RECTS) {
    const padX = (rect.maxX - rect.minX < 2.6) ? 0.12 : r;
    const padZ = (rect.maxZ - rect.minZ < 2.0) ? 0.12 : r;
    if (x >= rect.minX + padX && x <= rect.maxX - padX && z >= rect.minZ + padZ && z <= rect.maxZ - padZ) {
      inRect = true;
      break;
    }
  }
  if (!inRect) return false;
  for (const o of OBSTACLES) {
    if (x + r > o.minX && x - r < o.maxX && z + r > o.minZ && z - r < o.maxZ) {
      return false;
    }
  }
  return true;
}

export function resolveMovement(curX, curZ, nextX, nextZ, r = 0.36) {
  if (isPositionWalkable(nextX, nextZ, r)) return { x: nextX, z: nextZ };
  if (isPositionWalkable(nextX, curZ, r)) return { x: nextX, z: curZ };
  if (isPositionWalkable(curX, nextZ, r)) return { x: curX, z: nextZ };
  return { x: curX, z: curZ };
}

export function clampCameraToRooms(camX, camZ, fallbackX, fallbackZ) {
  if (isPositionWalkable(camX, camZ, 0.25)) return { x: camX, z: camZ };
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) * 0.5;
    const tx = fallbackX + (camX - fallbackX) * mid;
    const tz = fallbackZ + (camZ - fallbackZ) * mid;
    if (isPointInAnyRoom(tx, tz, 0.22)) lo = mid;
    else hi = mid;
  }
  return {
    x: fallbackX + (camX - fallbackX) * lo,
    z: fallbackZ + (camZ - fallbackZ) * lo
  };
}

function isPointInAnyRoom(x, z, pad = 0.2) {
  for (const rect of WALKABLE_RECTS) {
    if (x >= rect.minX + pad && x <= rect.maxX - pad && z >= rect.minZ + pad && z <= rect.maxZ - pad) {
      return true;
    }
  }
  return false;
}

// Curated AI Visitor waypoints spanning ALL 3 gallery wings + transit hubs
export const VISITOR_WAYPOINTS = [
  // Main Hall
  { id: 'm_west_1', x: -7.5, z: -4.2, lookAt: [-10, 1.9, -4.2], room: 'main', admire: true },
  { id: 'm_west_2', x: -7.5, z: 0.0, lookAt: [-10, 1.9, 0.0], room: 'main', admire: true },
  { id: 'm_west_3', x: -7.5, z: 4.1, lookAt: [-10, 1.9, 4.1], room: 'main', admire: true },
  { id: 'm_north_w', x: -6.2, z: -5.6, lookAt: [-6.2, 2.0, -8.0], room: 'main', admire: true },
  { id: 'm_north_hero', x: 0.0, z: -5.4, lookAt: [0, 2.4, -8.0], room: 'main', admire: true },
  { id: 'm_north_e', x: 6.2, z: -5.6, lookAt: [6.2, 2.0, -8.0], room: 'main', admire: true },
  { id: 'm_mon_w', x: -2.5, z: -2.4, lookAt: [0, 1.8, -2.4], room: 'main', admire: true },
  { id: 'm_mon_e', x: 2.5, z: -2.4, lookAt: [0, 1.8, -2.4], room: 'main', admire: true },
  { id: 'm_control_peek', x: 4.5, z: 6.3, lookAt: [4.5, 1.8, 10.0], room: 'main', admire: true },
  { id: 'm_hub_e', x: 8.0, z: 0.0, lookAt: [12, 1.8, 0], room: 'main', admire: false },

  // Archway 1
  { id: 'arch_1', x: 10.4, z: 0.0, lookAt: [14, 1.8, 0], room: 'arch1', admire: false },

  // World Treasures Hall
  { id: 't_hub_w', x: 12.8, z: 0.0, lookAt: [20.8, 1.8, 0], room: 'treasures', admire: false },
  { id: 't_hub_e', x: 28.8, z: 0.0, lookAt: [33, 1.8, 0], room: 'treasures', admire: false },
  { id: 't_tut_w', x: 17.8, z: -0.6, lookAt: [20.8, 1.75, 0], room: 'treasures', admire: true },
  { id: 't_tut_e', x: 23.8, z: 0.6, lookAt: [20.8, 1.75, 0], room: 'treasures', admire: true },
  { id: 't_rosetta', x: 15.2, z: -2.1, lookAt: [15.25, 1.4, -3.8], room: 'treasures', admire: true },
  { id: 't_ashoka', x: 26.3, z: -2.0, lookAt: [26.3, 1.6, -3.8], room: 'treasures', admire: true },
  { id: 't_ming', x: 15.2, z: 2.1, lookAt: [15.2, 1.5, 3.8], room: 'treasures', admire: true },
  { id: 't_faberge', x: 26.3, z: 2.1, lookAt: [26.3, 1.45, 3.8], room: 'treasures', admire: true },
  { id: 't_art_nw', x: 14.8, z: -5.8, lookAt: [14.8, 2.2, -8.0], room: 'treasures', admire: true },
  { id: 't_art_ne', x: 26.6, z: -5.8, lookAt: [26.6, 2.2, -8.0], room: 'treasures', admire: true },
  { id: 't_art_s', x: 26.0, z: 5.8, lookAt: [26.0, 2.2, 8.0], room: 'treasures', admire: true },

  // Archway 2
  { id: 'arch_2', x: 31.2, z: 0.0, lookAt: [35, 1.8, 0], room: 'arch2', admire: false },

  // Memory Wing
  { id: 'w_hub_w', x: 33.6, z: 0.0, lookAt: [40.6, 1.8, 0], room: 'wing', admire: false },
  { id: 'w_north_1', x: 35.8, z: -5.9, lookAt: [35.8, 2.0, -8.0], room: 'wing', admire: true },
  { id: 'w_north_2', x: 40.8, z: -5.9, lookAt: [40.8, 2.0, -8.0], room: 'wing', admire: true },
  { id: 'w_north_3', x: 45.6, z: -5.9, lookAt: [45.6, 2.0, -8.0], room: 'wing', admire: true },
  { id: 'w_east_1', x: 47.2, z: -2.8, lookAt: [49.6, 2.0, -2.8], room: 'wing', admire: true },
  { id: 'w_east_2', x: 47.2, z: 2.8, lookAt: [49.6, 2.0, 2.8], room: 'wing', admire: true },
  { id: 'w_globe_w', x: 38.0, z: 0.0, lookAt: [40.6, 1.8, 0], room: 'wing', admire: true },
  { id: 'w_globe_e', x: 43.2, z: 0.0, lookAt: [40.6, 1.8, 0], room: 'wing', admire: true }
];
