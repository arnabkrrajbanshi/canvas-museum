import * as THREE from 'three';
import { ROOMS, OPENINGS } from './museumLayout.js';
import { MUSEUM_CONFIG } from './config.js';
import {
  createOakFloorTexture,
  createOakRoughnessTexture,
  createPlasterWallTexture,
  createPlasterBumpTexture,
  createTravertineTexture,
  createControlFloorTexture,
  createAOSoftEdgeTexture,
  createSignTexture,
  createHeroDedicationTexture
} from './textures.js';

export function buildMuseumArchitecture(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const oakRoughMap = createOakRoughnessTexture();
  const plasterBumpMap = createPlasterBumpTexture();
  const aoTex = createAOSoftEdgeTexture();
  const aoFloorMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0.55, depthWrite: false });

  // Physically based materials tuned for museum IBL reflections
  const mainFloorMat = new THREE.MeshStandardMaterial({
    map: createOakFloorTexture('light'),
    roughnessMap: oakRoughMap,
    bumpMap: oakRoughMap,
    bumpScale: 0.012,
    roughness: 0.62,
    metalness: 0.05,
    envMapIntensity: 0.58
  });
  const wingFloorMat = new THREE.MeshStandardMaterial({
    map: createOakFloorTexture('warm'),
    roughnessMap: oakRoughMap,
    bumpMap: oakRoughMap,
    bumpScale: 0.012,
    roughness: 0.58,
    metalness: 0.06,
    envMapIntensity: 0.62
  });
  const controlFloorMat = new THREE.MeshStandardMaterial({
    map: createControlFloorTexture(),
    roughness: 0.36,
    metalness: 0.32,
    envMapIntensity: 0.85
  });

  const mainWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture('#f0ebe1'),
    bumpMap: plasterBumpMap,
    bumpScale: 0.008,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.42
  });
  const wingWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture('#e5dfd4'),
    bumpMap: plasterBumpMap,
    bumpScale: 0.008,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.42
  });
  const controlWallMat = new THREE.MeshStandardMaterial({
    color: 0x1f262f,
    roughness: 0.66,
    metalness: 0.28,
    envMapIntensity: 0.72
  });

  const travertineMat = new THREE.MeshStandardMaterial({
    map: createTravertineTexture(),
    roughness: 0.48,
    metalness: 0.05,
    envMapIntensity: 0.62
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a1e,
    roughness: 0.44,
    metalness: 0.06,
    envMapIntensity: 0.6
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a665,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.45
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x262c34,
    roughness: 0.36,
    metalness: 0.78,
    envMapIntensity: 1.1
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    roughness: 0.95
  });
  const controlCeilingMat = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    roughness: 0.85
  });
  const skylightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8ea,
    emissive: 0xfff3d8,
    emissiveIntensity: 0.9,
    roughness: 0.25
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x89b3c4,
    transparent: true,
    opacity: 0.2,
    roughness: 0.1,
    metalness: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const controlStripMat = new THREE.MeshStandardMaterial({
    color: 0x56c5b8,
    emissive: 0x3fa89c,
    emissiveIntensity: 1.4,
    roughness: 0.2
  });
  const trackBulbMat = new THREE.MeshBasicMaterial({ color: 0xfff3cf });

  const dayEmissiveRefs = { skylightMat, controlStripMat, galleryTracks: [trackBulbMat] };

  // Helper to place solid box wall segment from min/max coordinates
  function addBox(x1, x2, y1, y2, z1, z2, mat, cast = false, receive = true) {
    const w = x2 - x1;
    const h = y2 - y1;
    const d = z2 - z1;
    if (w <= 0.001 || h <= 0.001 || d <= 0.001) return null;
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  }

  // ======================== FLOORS ========================
  addBox(ROOMS.main.minX, ROOMS.main.maxX, -0.1, 0, ROOMS.main.minZ, ROOMS.main.maxZ, mainFloorMat, false, true);
  // Archway threshold
  addBox(OPENINGS.archway.x1, OPENINGS.archway.x2, -0.1, 0, OPENINGS.archway.zMin, OPENINGS.archway.zMax, travertineMat, false, true);
  addBox(ROOMS.wing.minX, ROOMS.wing.maxX, -0.1, 0, ROOMS.wing.minZ, ROOMS.wing.maxZ, wingFloorMat, false, true);
  // Door thresholds to control room
  addBox(OPENINGS.mainToControlDoor.xMin, OPENINGS.mainToControlDoor.xMax, -0.1, 0, 8.0, 8.8, darkSteelMat, false, true);
  addBox(OPENINGS.wingToControlDoor.xMin, OPENINGS.wingToControlDoor.xMax, -0.1, 0, 8.0, 8.8, darkSteelMat, false, true);
  // Control room floor
  addBox(ROOMS.control.minX, ROOMS.control.maxX, -0.1, 0, ROOMS.control.minZ, ROOMS.control.maxZ, controlFloorMat, false, true);

  // ======================== CEILINGS ========================
  addBox(-10.4, 10.4, 5.0, 5.2, -8.4, 8.4, ceilingMat, false, false);
  addBox(10.4, 29.2, 5.0, 5.2, -8.4, 8.4, ceilingMat, false, false);
  addBox(3.0, 17.8, 3.6, 3.85, 8.4, 17.2, controlCeilingMat, false, false);

  // Recessed Skylight diffusers in Main Hall & Memory Wing
  const skyPanels = [
    [-4.5, 4.5, -3.5, -0.8],
    [-4.5, 4.5, 1.5, 4.2],
    [15.0, 24.5, -3.5, -0.8],
    [15.0, 24.5, 1.5, 4.2]
  ];
  for (const [x1, x2, z1, z2] of skyPanels) {
    // Frame bevel
    addBox(x1 - 0.18, x2 + 0.18, 4.92, 5.02, z1 - 0.18, z2 + 0.18, walnutMat, false, false);
    addBox(x1, x2, 4.94, 4.99, z1, z2, skylightMat, false, false);
  }

  const trackBulbGeo = new THREE.CircleGeometry(0.055, 8);
  const trackHousingGeo = new THREE.CylinderGeometry(0.055, 0.075, 0.18, 10);

  // Track lighting rails along galleries
  function addTrackRail(x1, z1, x2, z2) {
    const isX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const len = isX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(isX ? len : 0.08, 0.06, isX ? 0.08 : len),
      darkSteelMat
    );
    rail.position.set((x1 + x2) / 2, 4.72, (z1 + z2) / 2);
    group.add(rail);

    // Small brass spotlight heads along rail
    const count = Math.max(2, Math.floor(len / 3.4));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const sx = x1 + (x2 - x1) * t;
      const sz = z1 + (z2 - z1) * t;
      const housing = new THREE.Mesh(trackHousingGeo, brassMat);
      housing.position.set(sx, 4.58, sz);
      housing.rotation.x = isX ? (sz < 0 ? -0.35 : 0.35) : 0;
      housing.rotation.z = !isX ? (sx < 10 ? 0.35 : -0.35) : 0;
      group.add(housing);

      const bulb = new THREE.Mesh(trackBulbGeo, trackBulbMat);
      bulb.position.set(sx, 4.49, sz);
      bulb.rotation.x = Math.PI / 2;
      group.add(bulb);
    }
  }
  addTrackRail(-7.6, -6.2, -7.6, 6.2);
  addTrackRail(-7.4, -6.2, 7.4, -6.2);
  addTrackRail(7.6, -6.2, 7.6, -2.8);
  addTrackRail(7.6, 2.8, 7.6, 6.2);
  addTrackRail(13.2, -6.2, 26.5, -6.2);
  addTrackRail(26.5, -5.2, 26.5, 5.2);
  addTrackRail(13.2, 5.2, 26.5, 5.2);

  // ======================== MAIN HALL WALLS ========================
  // North wall (z = -8)
  addBox(-10.4, 10.4, 0, 5.0, -8.4, -8.0, mainWallMat);
  // West wall (x = -10)
  addBox(-10.4, -10.0, 0, 5.0, -8.0, 8.0, mainWallMat);
  // Baseboards + Wainscoting around Main Hall
  addBox(-10.0, 10.0, 0, 0.22, -8.02, -7.94, walnutMat);
  addBox(-10.02, -9.94, 0, 0.22, -8.0, 8.0, walnutMat);
  addBox(-10.0, 10.0, 4.86, 5.0, -8.02, -7.92, travertineMat);
  addBox(-10.02, -9.92, 4.86, 5.0, -8.0, 8.0, travertineMat);

  // Hero Dedication Wall Plaque in Main Hall North Center
  const heroTex = createHeroDedicationTexture(MUSEUM_CONFIG.title, MUSEUM_CONFIG.subtitle);
  const heroPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 2.04),
    new THREE.MeshBasicMaterial({ map: heroTex, transparent: true })
  );
  heroPanel.position.set(0, 3.25, -7.95);
  group.add(heroPanel);

  // Subtle fluted accent panel behind hero text
  addBox(-3.9, 3.9, 1.55, 4.55, -8.0, -7.97, travertineMat, false, true);

  // ======================== SHARED WALL: MAIN HALL ↔ MEMORY WING (x = 10..10.8) ========================
  const ax1 = OPENINGS.archway.x1;
  const ax2 = OPENINGS.archway.x2;
  const azMin = OPENINGS.archway.zMin;
  const azMax = OPENINGS.archway.zMax;
  const aH = OPENINGS.archway.height;

  addBox(ax1, ax2, 0, 5.0, -8.4, azMin, mainWallMat);
  addBox(ax1, ax2, 0, 5.0, azMax, 8.4, mainWallMat);
  addBox(ax1, ax2, aH, 5.0, azMin, azMax, mainWallMat);

  // Archway walnut + brass portal frame
  addBox(ax1 - 0.08, ax2 + 0.08, 0, aH, azMin - 0.14, azMin + 0.08, walnutMat);
  addBox(ax1 - 0.08, ax2 + 0.08, 0, aH, azMax - 0.08, azMax + 0.14, walnutMat);
  addBox(ax1 - 0.1, ax2 + 0.1, aH - 0.12, aH + 0.12, azMin - 0.14, azMax + 0.14, walnutMat);
  addBox(ax1 - 0.12, ax2 + 0.12, aH - 0.14, aH - 0.1, azMin, azMax, brassMat);

  // Overhead archway signage (both sides!)
  const toWingTex = createSignTexture('MEMORY WING', 'Outings & Nights · 2021–2022', {
    bg: '#23201b', fg: '#f4e8ce', border: '#c2a062'
  });
  const toWingSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.72),
    new THREE.MeshStandardMaterial({ map: toWingTex, roughness: 0.45 })
  );
  toWingSign.position.set(ax1 - 0.04, aH + 0.56, 0);
  toWingSign.rotation.y = -Math.PI / 2;
  group.add(toWingSign);

  const toMainTex = createSignTexture('MAIN HALL', 'Hall of Friendship · 2020', {
    bg: '#23201b', fg: '#f4e8ce', border: '#c2a062'
  });
  const toMainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.72),
    new THREE.MeshStandardMaterial({ map: toMainTex, roughness: 0.45 })
  );
  toMainSign.position.set(ax2 + 0.04, aH + 0.56, 0);
  toMainSign.rotation.y = Math.PI / 2;
  group.add(toMainSign);

  // ======================== MEMORY WING WALLS ========================
  addBox(10.4, 29.2, 0, 5.0, -8.4, -8.0, wingWallMat); // North
  addBox(28.8, 29.2, 0, 5.0, -8.0, 8.0, wingWallMat);  // East
  // Baseboards & crown molding
  addBox(10.8, 28.8, 0, 0.22, -8.02, -7.94, walnutMat);
  addBox(28.74, 28.82, 0, 0.22, -8.0, 8.0, walnutMat);
  addBox(10.8, 28.8, 4.86, 5.0, -8.02, -7.92, travertineMat);
  addBox(28.72, 28.82, 4.86, 5.0, -8.0, 8.0, travertineMat);

  // ======================== SOUTH WALL (z = 8.0..8.8) WITH DOORS & GLASS WINDOWS ========================
  // Build wall outside Control Room solid
  addBox(-10.4, 3.8, 0, 5.0, 8.0, 8.8, mainWallMat);
  addBox(17.0, 29.2, 0, 5.0, 8.0, 8.8, wingWallMat);
  // Baseboards on outer South walls
  addBox(-10.0, 3.8, 0, 0.22, 7.94, 8.02, walnutMat);
  addBox(17.0, 28.8, 0, 0.22, 7.94, 8.02, walnutMat);

  // Wall segments between openings across x = 3.8..17.0 (height 3.6..5.0 solid above control room ceiling)
  addBox(3.4, 17.4, 3.6, 5.0, 8.0, 8.8, mainWallMat);

  // Helper for observation glass window section
  function buildWindowSegment(win) {
    addBox(win.xMin, win.xMax, 0, win.yBottom, 8.0, 8.8, mainWallMat);
    addBox(win.xMin, win.xMax, win.yTop, 3.6, 8.0, 8.8, mainWallMat);
    // Steel frame
    addBox(win.xMin - 0.04, win.xMax + 0.04, win.yBottom - 0.04, win.yBottom + 0.04, 7.98, 8.82, darkSteelMat);
    addBox(win.xMin - 0.04, win.xMax + 0.04, win.yTop - 0.04, win.yTop + 0.04, 7.98, 8.82, darkSteelMat);
    // Glass pane
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(win.xMax - win.xMin, win.yTop - win.yBottom),
      glassMat
    );
    pane.position.set((win.xMin + win.xMax) / 2, (win.yBottom + win.yTop) / 2, 8.4);
    group.add(pane);
  }

  // Helper for steel-framed security door
  function buildSecurityDoorway(door, signText) {
    addBox(door.xMin, door.xMax, door.height, 3.6, 8.0, 8.8, mainWallMat);
    addBox(door.xMin - 0.08, door.xMin + 0.06, 0, door.height, 7.96, 8.84, darkSteelMat);
    addBox(door.xMax - 0.06, door.xMax + 0.08, 0, door.height, 7.96, 8.84, darkSteelMat);
    addBox(door.xMin - 0.08, door.xMax + 0.08, door.height - 0.08, door.height + 0.08, 7.96, 8.84, darkSteelMat);

    // Subtle open-door LED accent bar above frame
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.06, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x45d3b5 })
    );
    led.position.set((door.xMin + door.xMax) / 2, door.height + 0.14, 7.96);
    group.add(led);

    // Gallery-side signage
    const secTex = createSignTexture(signText, 'Live CCTV Surveillance', {
      bg: '#141a21', fg: '#dce6ee', subFg: '#56c5b8', border: '#3c5460'
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 0.56),
      new THREE.MeshStandardMaterial({ map: secTex, roughness: 0.35 })
    );
    sign.position.set((door.xMin + door.xMax) / 2, door.height + 0.54, 7.94);
    sign.rotation.y = Math.PI;
    group.add(sign);
  }

  // Pillars between windows and doors
  addBox(5.1, 5.4, 0, 3.6, 8.0, 8.8, darkSteelMat);
  addBox(7.8, 8.2, 0, 3.6, 8.0, 8.8, darkSteelMat);
  addBox(9.6, 11.2, 0, 3.6, 8.0, 8.8, mainWallMat);
  addBox(12.6, 13.0, 0, 3.6, 8.0, 8.8, darkSteelMat);
  addBox(15.4, 15.8, 0, 3.6, 8.0, 8.8, darkSteelMat);

  buildWindowSegment(OPENINGS.mainGlassWindow);
  buildSecurityDoorway(OPENINGS.mainToControlDoor, 'CONTROL ROOM');
  buildWindowSegment(OPENINGS.centerGlassWindow);
  buildWindowSegment(OPENINGS.wingGlassWindow);
  buildSecurityDoorway(OPENINGS.wingToControlDoor, 'CONTROL ROOM');
  buildWindowSegment(OPENINGS.wingGlassWindowRight);

  // ======================== SECURITY CONTROL ROOM SHELL ========================
  addBox(3.0, 3.4, 0, 3.6, 8.4, 17.2, controlWallMat);   // West
  addBox(17.4, 17.8, 0, 3.6, 8.4, 17.2, controlWallMat); // East
  addBox(3.0, 17.8, 0, 3.6, 16.8, 17.2, controlWallMat); // South (CCTV Monitor Wall)

  // Teal recessed light strips inside Control Room ceiling & side walls
  addBox(4.0, 16.8, 3.52, 3.58, 9.6, 9.72, controlStripMat, false, false);
  addBox(4.0, 16.8, 3.52, 3.58, 15.6, 15.72, controlStripMat, false, false);
  addBox(3.41, 3.46, 2.9, 2.95, 9.2, 16.4, controlStripMat, false, false);
  addBox(17.34, 17.39, 2.9, 2.95, 9.2, 16.4, controlStripMat, false, false);

  // Control Room exit sign facing back into the galleries
  const exitTex = createSignTexture('EXIT TO GALLERIES', 'Main Hall  ←  |  →  Memory Wing', {
    bg: '#141a21', fg: '#e5edf3', subFg: '#6bc7ba', border: '#355159'
  });
  const exitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.56),
    new THREE.MeshBasicMaterial({ map: exitTex })
  );
  exitSign.position.set(10.4, 3.15, 8.85);
  group.add(exitSign);

  // ======================== CONTROL ROOM FURNITURE ========================
  // Operator Console Desk
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.1, 1.15), new THREE.MeshStandardMaterial({ color: 0x2d3540, roughness: 0.45, metalness: 0.4 }));
  deskTop.position.set(10.4, 0.78, 13.65);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);
  // Desk edge teal trim
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(8.24, 0.03, 0.03), controlStripMat);
  deskTrim.position.set(10.4, 0.82, 13.07);
  deskGroup.add(deskTrim);
  // Desk legs/pedestals
  for (const dx of [-3.6, 0, 3.6]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.95), darkSteelMat);
    leg.position.set(10.4 + dx, 0.375, 13.65);
    deskGroup.add(leg);
  }
  // Keyboard & mouse/joystick props
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.24), new THREE.MeshStandardMaterial({ color: 0x11151a, roughness: 0.5 }));
  kb.position.set(10.4, 0.85, 13.4);
  deskGroup.add(kb);
  const ptzStick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.18, 12), darkSteelMat);
  ptzStick.position.set(11.15, 0.92, 13.45);
  deskGroup.add(ptzStick);
  const ptzBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.26), new THREE.MeshStandardMaterial({ color: 0x161c24, roughness: 0.5 }));
  ptzBase.position.set(11.15, 0.85, 13.45);
  deskGroup.add(ptzBase);

  // Small diagnostic desk screen (left side of desk)
  const diagTex = createSignTexture('SYS ONLINE', '6/6 FEEDS NOMINAL · 10 FPS ROUND-ROBIN', {
    width: 512, height: 288, bg: '#0c161b', fg: '#5fd4c2', subFg: '#a8c6c2',
    border: '#2d6864', borderWidth: 4,
    titleFont: '600 44px "JetBrains Mono", monospace',
    subFont: '500 18px "JetBrains Mono", monospace'
  });
  const diagScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.65),
    new THREE.MeshBasicMaterial({ map: diagTex })
  );
  diagScreen.position.set(8.2, 1.24, 13.78);
  diagScreen.rotation.y = Math.PI + 0.18;
  deskGroup.add(diagScreen);
  const diagStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.14), darkSteelMat);
  diagStand.position.set(8.2, 0.93, 13.82);
  deskGroup.add(diagStand);

  // Swivel Operator Chair
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 8), darkSteelMat);
  chairBase.position.set(10.4, 0.08, 12.42);
  deskGroup.add(chairBase);
  const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 10), darkSteelMat);
  chairPost.position.set(10.4, 0.29, 12.42);
  deskGroup.add(chairPost);
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.56), new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.75 }));
  chairSeat.position.set(10.4, 0.52, 12.42);
  deskGroup.add(chairSeat);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.66, 0.1), new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.75 }));
  chairBack.position.set(10.4, 0.86, 12.16);
  deskGroup.add(chairBack);

  // Server Rack Cabinet along West Control Room wall
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 2.9), new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.5, metalness: 0.6 }));
  rack.position.set(4.15, 1.175, 13.0);
  deskGroup.add(rack);
  // Server blinking status LEDs
  const serverLeds = [];
  for (let i = 0; i < 12; i++) {
    const lMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xf2a649 : 0x45d3b5 });
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.08), lMat);
    dot.position.set(4.64, 0.55 + (i % 6) * 0.28, 12.1 + Math.floor(i / 6) * 1.4);
    deskGroup.add(dot);
    serverLeds.push(lMat);
  }

  group.add(deskGroup);

  // Soft raytraced-style baked Ambient Occlusion cove strips along gallery wall-floor junctions
  function addFloorAO(x, z, len, rotY) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.72), aoFloorMat);
    strip.rotation.order = 'YXZ';
    strip.rotation.y = rotY;
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.004, z);
    group.add(strip);
  }
  addFloorAO(0, -7.62, 20.0, 0);               // Main Hall North
  addFloorAO(-9.62, 0, 16.0, Math.PI / 2);     // Main Hall West
  addFloorAO(0, 7.62, 20.0, Math.PI);          // Main Hall South
  addFloorAO(19.8, -7.62, 18.0, 0);            // Memory Wing North
  addFloorAO(28.42, 0, 16.0, -Math.PI / 2);    // Memory Wing East
  addFloorAO(19.8, 7.62, 18.0, Math.PI);       // Memory Wing South

  // Return dynamic refs for console radar attachment, animations, and lighting modes
  return {
    group,
    dayEmissiveRefs,
    serverLeds,
    consoleRadarAnchor: new THREE.Vector3(12.6, 1.24, 13.78)
  };
}
