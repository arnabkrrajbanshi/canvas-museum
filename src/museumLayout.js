// Single source of truth for spatial coordinates, rooms, doors, glass windows,
// collision AABBs, pedestal footprints, and AI visitor navigation.

export const ROOMS = {
  main: {
    id: 'main',
    name: 'Main Hall',
    sub: 'Hall of Friendship · 2020',
    minX: -10, maxX: 10,
    minZ: -8, maxZ: 8,
    height: 5.0,
    spawn: { x: 0, z: 4.5, yaw: 0 } // facing North (-Z)
  },
  wing: {
    id: 'wing',
    name: 'Memory Wing',
    sub: 'Outings & Nights · 2021–2022',
    minX: 10.8, maxX: 28.8,
    minZ: -8, maxZ: 8,
    height: 5.0,
    spawn: { x: 13.0, z: 0, yaw: -Math.PI / 2 } // facing East (+X)
  },
  control: {
    id: 'control',
    name: 'Control Room',
    sub: 'CCTV Surveillance Deck',
    minX: 3.4, maxX: 17.4,
    minZ: 8.8, maxZ: 16.8,
    height: 3.6,
    spawn: { x: 10.4, z: 11.4, yaw: Math.PI } // facing South (+Z) toward monitor wall
  }
};

export const WALL_THICKNESS = 0.8; // Between Main↔Wing and Halls↔Control

// Openings along shared walls (used by both geometry builder and collision generator)
export const OPENINGS = {
  // Archway between Main Hall (x=10) and Memory Wing (x=10.8)
  archway: { x1: 10.0, x2: 10.8, zMin: -2.2, zMax: 2.2, height: 3.7 },
  // Doors between Main/Wing (z=8) and Control Room (z=8.8)
  mainToControlDoor: { xMin: 5.4, xMax: 7.8, z1: 8.0, z2: 8.8, height: 2.9 },
  wingToControlDoor: { xMin: 13.0, xMax: 15.4, z1: 8.0, z2: 8.8, height: 2.9 },
  // Observation windows into Control Room (glass blocks walking, lets light & sight through)
  mainGlassWindow: { xMin: 3.8, xMax: 5.1, z1: 8.0, z2: 8.8, yBottom: 1.0, yTop: 2.85 },
  centerGlassWindow: { xMin: 8.2, xMax: 9.6, z1: 8.0, z2: 8.8, yBottom: 1.0, yTop: 2.85 },
  wingGlassWindow: { xMin: 11.2, xMax: 12.6, z1: 8.0, z2: 8.8, yBottom: 1.0, yTop: 2.85 },
  wingGlassWindowRight: { xMin: 15.8, xMax: 17.0, z1: 8.0, z2: 8.8, yBottom: 1.0, yTop: 2.85 }
};

// Solid circular/box obstacle footprints (pedestals, benches, operator console)
export const OBSTACLES = [
  // Main Hall
  { id: 'friendship-monument', minX: -1.45, maxX: 1.45, minZ: -3.85, maxZ: -0.95 },
  { id: 'armillary-pedestal', minX: -5.9, maxX: -4.5, minZ: -4.2, maxZ: -2.8 },
  { id: 'monolith-pedestal', minX: 4.5, maxX: 5.9, minZ: -4.2, maxZ: -2.8 },
  { id: 'hourglass-pedestal', minX: -5.9, maxX: -4.5, minZ: 2.1, maxZ: 3.5 },
  { id: 'dedication-podium', minX: -3.0, maxX: -2.0, minZ: 4.0, maxZ: 5.0 },
  { id: 'main-bench-west', minX: -4.0, maxX: -1.6, minZ: 0.8, maxZ: 1.7 },
  { id: 'main-bench-east', minX: 1.6, maxX: 4.0, minZ: 0.8, maxZ: 1.7 },

  // Memory Wing
  { id: 'memory-globe', minX: 18.4, maxX: 21.2, minZ: -1.4, maxZ: 1.4 },
  { id: 'camera-relic', minX: 14.3, maxX: 15.7, minZ: -4.7, maxZ: -3.3 },
  { id: 'night-beacon', minX: 23.6, maxX: 25.0, minZ: 2.4, maxZ: 3.8 },
  { id: 'vinyl-display', minX: 23.6, maxX: 25.0, minZ: -4.7, maxZ: -3.3 },
  { id: 'savin-arch', minX: 14.3, maxX: 15.7, minZ: 2.4, maxZ: 3.8 },
  { id: 'wing-bench-north', minX: 18.5, maxX: 21.1, minZ: -4.5, maxZ: -3.6 },
  { id: 'wing-bench-south', minX: 18.5, maxX: 21.1, minZ: 3.6, maxZ: 4.5 },

  // Control Room
  { id: 'console-desk', minX: 6.2, maxX: 14.6, minZ: 13.0, maxZ: 14.3 },
  { id: 'server-rack', minX: 3.7, maxX: 4.8, minZ: 11.4, maxZ: 14.6 },
  { id: 'control-chair', minX: 9.8, maxX: 11.0, minZ: 11.9, maxZ: 12.95 }
];

// Walkable zones (union of rooms + doorway strips) for fast exact containment checks
export const WALKABLE_RECTS = [
  // Main Hall interior (with small wall padding applied per agent radius)
  { minX: -9.95, maxX: 9.95, minZ: -7.95, maxZ: 7.95 },
  // Archway strip Main <-> Wing
  { minX: 9.8, maxX: 11.0, minZ: -2.05, maxZ: 2.05 },
  // Memory Wing interior
  { minX: 10.85, maxX: 28.75, minZ: -7.95, maxZ: 7.95 },
  // Doorway Main <-> Control
  { minX: 5.55, maxX: 7.65, minZ: 7.8, maxZ: 9.0 },
  // Doorway Wing <-> Control
  { minX: 13.15, maxX: 15.25, minZ: 7.8, maxZ: 9.0 },
  // Control Room interior
  { minX: 3.45, maxX: 17.35, minZ: 8.85, maxZ: 16.75 }
];

// Exact room classifier for HUD, CCTV occupancy counts, and minimap
export function getRoomAt(x, z) {
  if (z >= 8.4) return ROOMS.control;
  if (x >= 10.4) return ROOMS.wing;
  return ROOMS.main;
}

// Check if circle at (x, z) with radius r is valid walkable floor (no wall or obstacle hit)
export function isPositionWalkable(x, z, r = 0.36) {
  // Inside at least one walkable rect (considering radius clearance on exterior wall edges)
  let inRect = false;
  for (const rect of WALKABLE_RECTS) {
    // Allow passing cleanly through narrow doorway strips without full rect shrinking on crossing axis
    const padX = (rect.maxX - rect.minX < 2.6) ? 0.12 : r;
    const padZ = (rect.maxZ - rect.minZ < 2.0) ? 0.12 : r;
    if (x >= rect.minX + padX && x <= rect.maxX - padX && z >= rect.minZ + padZ && z <= rect.maxZ - padZ) {
      inRect = true;
      break;
    }
  }
  if (!inRect) return false;

  // Reject if colliding with any solid obstacle
  for (const o of OBSTACLES) {
    if (x + r > o.minX && x - r < o.maxX && z + r > o.minZ && z - r < o.maxZ) {
      return false;
    }
  }
  return true;
}

// Clamp/slide movement vector cleanly against walls and pedestals
export function resolveMovement(curX, curZ, nextX, nextZ, r = 0.36) {
  if (isPositionWalkable(nextX, nextZ, r)) return { x: nextX, z: nextZ };
  if (isPositionWalkable(nextX, curZ, r)) return { x: nextX, z: curZ };
  if (isPositionWalkable(curX, nextZ, r)) return { x: curX, z: nextZ };
  return { x: curX, z: curZ };
}

// Also clamp a 3rd-person camera point softly inside the museum so it never goes behind an exterior wall
export function clampCameraToRooms(camX, camZ, fallbackX, fallbackZ) {
  if (isPositionWalkable(camX, camZ, 0.25)) return { x: camX, z: camZ };
  // Binary search pullback from player position toward desired camera position
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) * 0.5;
    const tx = fallbackX + (camX - fallbackX) * mid;
    const tz = fallbackZ + (camZ - fallbackZ) * mid;
    if (isPointInAnyRoom(tx, tz, 0.22)) {
      lo = mid;
    } else {
      hi = mid;
    }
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

// Curated AI Visitor waypoints covering exhibits, archways, and observation windows
export const VISITOR_WAYPOINTS = [
  // Main Hall photo & exhibit viewing spots
  { id: 'm_west_1', x: -7.7, z: -4.2, lookAt: [-10, 1.8, -4.2], room: 'main', admire: true },
  { id: 'm_west_2', x: -7.7, z: 0.0, lookAt: [-10, 1.8, 0.0], room: 'main', admire: true },
  { id: 'm_west_3', x: -7.7, z: 4.1, lookAt: [-10, 1.8, 4.1], room: 'main', admire: true },
  { id: 'm_north_w', x: -5.4, z: -5.8, lookAt: [-5.4, 1.8, -8.0], room: 'main', admire: true },
  { id: 'm_north_hero', x: 0.0, z: -5.4, lookAt: [0, 2.2, -8.0], room: 'main', admire: true },
  { id: 'm_north_e', x: 5.4, z: -5.8, lookAt: [5.4, 1.8, -8.0], room: 'main', admire: true },
  { id: 'm_south_w', x: -3.6, z: 5.8, lookAt: [-3.6, 1.8, 8.0], room: 'main', admire: true },
  { id: 'm_monument_w', x: -2.4, z: -2.4, lookAt: [0, 1.7, -2.4], room: 'main', admire: true },
  { id: 'm_monument_e', x: 2.4, z: -2.4, lookAt: [0, 1.7, -2.4], room: 'main', admire: true },
  { id: 'm_control_peek', x: 4.5, z: 6.4, lookAt: [4.5, 1.8, 9.5], room: 'main', admire: true },
  { id: 'm_east_hub', x: 7.5, z: 0.0, lookAt: [11, 1.8, 0], room: 'main', admire: false },
  { id: 'm_center_hub', x: 0.0, z: 2.8, lookAt: [0, 1.7, -2.4], room: 'main', admire: false },

  // Archway transit
  { id: 'arch_mid', x: 10.4, z: 0.0, lookAt: [14, 1.8, 0], room: 'arch', admire: false },

  // Memory Wing photo & exhibit viewing spots
  { id: 'w_entry_hub', x: 13.0, z: 0.0, lookAt: [19.8, 1.7, 0], room: 'wing', admire: false },
  { id: 'w_north_1', x: 15.2, z: -5.9, lookAt: [15.2, 1.8, -8.0], room: 'wing', admire: true },
  { id: 'w_north_2', x: 20.0, z: -5.9, lookAt: [20.0, 1.8, -8.0], room: 'wing', admire: true },
  { id: 'w_north_3', x: 24.8, z: -5.9, lookAt: [24.8, 1.8, -8.0], room: 'wing', admire: true },
  { id: 'w_east_1', x: 26.5, z: -2.8, lookAt: [28.8, 1.8, -2.8], room: 'wing', admire: true },
  { id: 'w_east_2', x: 26.5, z: 2.8, lookAt: [28.8, 1.8, 2.8], room: 'wing', admire: true },
  { id: 'w_south_1', x: 24.2, z: 5.8, lookAt: [24.2, 1.8, 8.0], room: 'wing', admire: true },
  { id: 'w_south_2', x: 19.6, z: 5.8, lookAt: [19.6, 1.8, 8.0], room: 'wing', admire: true },
  { id: 'w_globe_w', x: 17.4, z: 0.0, lookAt: [19.8, 1.7, 0], room: 'wing', admire: true },
  { id: 'w_globe_e', x: 22.3, z: 0.0, lookAt: [19.8, 1.7, 0], room: 'wing', admire: true },
  { id: 'w_camera_view', x: 13.4, z: -4.0, lookAt: [15.0, 1.4, -4.0], room: 'wing', admire: true }
];
