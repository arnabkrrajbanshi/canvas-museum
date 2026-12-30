import * as THREE from 'three';
import { ROOMS, OPENINGS } from './museumLayout.js';
import { MUSEUM_CONFIG } from './config.js';
import {
  createHerringboneParquetTextures,
  createCalacattaMarbleTexture,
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

  const parquetMain = createHerringboneParquetTextures('light');
  const parquetWing = createHerringboneParquetTextures('warm');
  const calacatta = createCalacattaMarbleTexture(4.8, 3.8);
  const plasterBump = createPlasterBumpTexture();
  const aoTex = createAOSoftEdgeTexture();
  const aoFloorMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0.56, depthWrite: false });

  // Hyper-realistic PBR Materials
  const mainFloorMat = new THREE.MeshStandardMaterial({
    map: parquetMain.map, roughnessMap: parquetMain.roughMap, bumpMap: parquetMain.roughMap, bumpScale: 0.015,
    roughness: 0.52, metalness: 0.06, envMapIntensity: 0.68
  });
  const marbleFloorMat = new THREE.MeshStandardMaterial({
    map: calacatta, roughness: 0.19, metalness: 0.08, envMapIntensity: 0.92
  });
  const wingFloorMat = new THREE.MeshStandardMaterial({
    map: parquetWing.map, roughnessMap: parquetWing.roughMap, bumpMap: parquetWing.roughMap, bumpScale: 0.015,
    roughness: 0.48, metalness: 0.06, envMapIntensity: 0.72
  });
  const controlFloorMat = new THREE.MeshStandardMaterial({
    map: createControlFloorTexture(), roughness: 0.3, metalness: 0.36, envMapIntensity: 0.92
  });

  const mainWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture('#f0ebe0', 17), bumpMap: plasterBump, bumpScale: 0.008,
    roughness: 0.86, envMapIntensity: 0.44
  });
  // Deep museum taupe-slate gallery walls make Tutankhamun gold & masterpieces POP like the Louvre!
  const treasuresWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture('#3a3e44', 33), bumpMap: plasterBump, bumpScale: 0.01,
    roughness: 0.82, envMapIntensity: 0.48
  });
  const wingWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture('#e6dfd4', 51), bumpMap: plasterBump, bumpScale: 0.008,
    roughness: 0.86, envMapIntensity: 0.44
  });
  const controlWallMat = new THREE.MeshStandardMaterial({
    color: 0x1b212a, roughness: 0.62, metalness: 0.3, envMapIntensity: 0.75
  });

  const travertineMat = new THREE.MeshStandardMaterial({
    map: createTravertineTexture(), roughness: 0.44, metalness: 0.05, envMapIntensity: 0.68
  });
  const columnMarbleMat = new THREE.MeshStandardMaterial({
    map: createCalacattaMarbleTexture(1.5, 2.2), roughness: 0.28, metalness: 0.06, envMapIntensity: 0.8
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x3b291d, roughness: 0.38, metalness: 0.06, envMapIntensity: 0.65
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4b06b, roughness: 0.2, metalness: 0.94, envMapIntensity: 1.55
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x222830, roughness: 0.34, metalness: 0.8, envMapIntensity: 1.15
  });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e7, roughness: 0.94 });
  const treasuresCeilMat = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.88 });
  const controlCeilMat = new THREE.MeshStandardMaterial({ color: 0x141920, roughness: 0.84 });
  const skylightMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0, emissive: 0xfff2d6, emissiveIntensity: 0.95, roughness: 0.2
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x89b3c4, transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.35,
    side: THREE.DoubleSide, depthWrite: false
  });
  const controlStripMat = new THREE.MeshStandardMaterial({
    color: 0x56c5b8, emissive: 0x3fa89c, emissiveIntensity: 1.45, roughness: 0.2
  });
  const trackBulbMat = new THREE.MeshBasicMaterial({ color: 0xfff4d4 });

  // Soft volumetric golden light-beam shader material for hero skylights (zero GPU cost, massive realism!)
  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xffe9be,
    transparent: true,
    opacity: 0.055,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const dayEmissiveRefs = { skylightMat, controlStripMat, galleryTracks: [trackBulbMat], rayMat };

  function addBox(x1, x2, y1, y2, z1, z2, mat, cast = false, receive = true) {
    const w = x2 - x1;
    const h = y2 - y1;
    const d = z2 - z1;
    if (w <= 0.001 || h <= 0.001 || d <= 0.001) return null;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  }

  // Classical fluted pilaster attached to walls for authentic museum architecture
  function addPilaster(x, z, rotY, height, mat = travertineMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.24), mat);
    plinth.position.y = 0.16;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.46, height - 0.72, 0.16), mat);
    shaft.position.y = 0.32 + (height - 0.72) / 2;
    const capital = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.28, 0.26), mat);
    capital.position.y = height - 0.26;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.22), brassMat);
    collar.position.y = height - 0.43;
    g.add(plinth, shaft, capital, collar);
    group.add(g);
  }

  // Lush potted indoor olive/fiddle-leaf museum planter
  function addMuseumPlanter(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.68, 16), travertineMat);
    pot.position.y = 0.34;
    pot.castShadow = true;
    pot.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.025, 8, 20), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.68;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x2d241b, roughness: 0.95 }));
    soil.position.y = 0.67;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 1.35, 10), walnutMat);
    trunk.position.y = 1.25;
    trunk.rotation.z = 0.06;
    g.add(pot, rim, soil, trunk);

    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x3f5f3c, roughness: 0.72 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x507249, roughness: 0.68 });
    const canopyCoords = [
      [0, 2.05, 0, 0.56], [-0.32, 1.85, 0.22, 0.42], [0.34, 1.92, -0.18, 0.44],
      [0.18, 2.25, 0.2, 0.38], [-0.22, 2.2, -0.22, 0.36]
    ];
    canopyCoords.forEach(([cx, cy, cz, r], idx) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), idx % 2 === 0 ? leafMat1 : leafMat2);
      puff.position.set(cx, cy, cz);
      puff.scale.set(1.0, 0.82, 1.0);
      puff.castShadow = true;
      g.add(puff);
    });
    group.add(g);
  }

  // ======================== FLOORS ========================
  addBox(ROOMS.main.minX, ROOMS.main.maxX, -0.1, 0, ROOMS.main.minZ, ROOMS.main.maxZ, mainFloorMat, false, true);
  addBox(OPENINGS.archMainTreasures.x1, OPENINGS.archMainTreasures.x2, -0.1, 0, -2.4, 2.4, travertineMat, false, true);
  addBox(ROOMS.treasures.minX, ROOMS.treasures.maxX, -0.1, 0, ROOMS.treasures.minZ, ROOMS.treasures.maxZ, marbleFloorMat, false, true);
  addBox(OPENINGS.archTreasuresWing.x1, OPENINGS.archTreasuresWing.x2, -0.1, 0, -2.4, 2.4, travertineMat, false, true);
  addBox(ROOMS.wing.minX, ROOMS.wing.maxX, -0.1, 0, ROOMS.wing.minZ, ROOMS.wing.maxZ, wingFloorMat, false, true);
  addBox(OPENINGS.mainToControlDoor.xMin, OPENINGS.mainToControlDoor.xMax, -0.1, 0, 8.0, 8.8, darkSteelMat, false, true);
  addBox(OPENINGS.treasuresToControlDoor.xMin, OPENINGS.treasuresToControlDoor.xMax, -0.1, 0, 8.0, 8.8, darkSteelMat, false, true);
  addBox(ROOMS.control.minX, ROOMS.control.maxX, -0.1, 0, ROOMS.control.minZ, ROOMS.control.maxZ, controlFloorMat, false, true);

  // Subtle recessed brass floor inlay runner framing the central sightline across ALL 3 halls!
  addBox(-8.5, 48.0, 0.002, 0.006, -2.2, -2.12, brassMat, false, false);
  addBox(-8.5, 48.0, 0.002, 0.006, 2.12, 2.2, brassMat, false, false);

  // ======================== CEILINGS & COFFERED SKYLIGHTS ========================
  addBox(-10.4, 10.4, 5.4, 5.6, -8.4, 8.4, ceilingMat, false, false);
  addBox(10.4, 31.2, 5.8, 6.0, -8.4, 8.4, treasuresCeilMat, false, false);
  addBox(31.2, 50.0, 5.4, 5.6, -8.4, 8.4, ceilingMat, false, false);
  addBox(3.0, 21.8, 3.8, 4.05, 8.4, 17.4, controlCeilMat, false, false);

  const skylights = [
    [-4.8, 4.8, -3.5, -0.7, 5.32],
    [-4.8, 4.8, 1.4, 4.2, 5.32],
    [15.4, 26.2, -3.8, 3.8, 5.72], // Grand World Treasures atrium skylight
    [35.6, 45.6, -3.5, -0.7, 5.32],
    [35.6, 45.6, 1.4, 4.2, 5.32]
  ];
  for (const [x1, x2, z1, z2, y] of skylights) {
    addBox(x1 - 0.24, x2 + 0.24, y - 0.02, y + 0.1, z1 - 0.24, z2 + 0.24, walnutMat, false, false);
    addBox(x1, x2, y - 0.06, y + 0.02, z1, z2, skylightMat, false, false);
    // Crisp architectural mullion crossbars inside atrium skylight
    if (x2 - x1 > 9.8) {
      addBox((x1 + x2) / 2 - 0.08, (x1 + x2) / 2 + 0.08, y - 0.08, y, z1, z2, darkSteelMat, false, false);
      addBox(x1, x2, y - 0.08, y, -0.08, 0.08, darkSteelMat, false, false);
    }
  }

  // Soft volumetric golden light shafts descending on the Friendship Monument & Golden Mask of Tutankhamun!
  function addGodRay(cx, cz, topY, topR, botR) {
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(topR, botR, topY - 0.1, 20, 1, true),
      rayMat
    );
    cone.position.set(cx, topY / 2, cz);
    group.add(cone);
  }
  addGodRay(0, -2.4, 5.3, 1.45, 2.75);
  addGodRay(20.8, 0, 5.7, 1.75, 3.35);
  addGodRay(40.6, 0, 5.3, 1.35, 2.55);

  // Track lighting rails
  const trackBulbGeo = new THREE.CircleGeometry(0.055, 8);
  const trackHousingGeo = new THREE.CylinderGeometry(0.055, 0.075, 0.18, 10);
  function addTrackRail(x1, z1, x2, z2, y = 5.05) {
    const isX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const len = isX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(isX ? len : 0.08, 0.06, isX ? 0.08 : len), darkSteelMat);
    rail.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    group.add(rail);
    const count = Math.max(2, Math.floor(len / 3.8));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const sx = x1 + (x2 - x1) * t;
      const sz = z1 + (z2 - z1) * t;
      const head = new THREE.Mesh(trackHousingGeo, brassMat);
      head.position.set(sx, y - 0.14, sz);
      head.rotation.x = isX ? (sz < 0 ? -0.35 : 0.35) : 0;
      head.rotation.z = !isX ? (sx < 20 ? 0.35 : -0.35) : 0;
      group.add(head);
      const bulb = new THREE.Mesh(trackBulbGeo, trackBulbMat);
      bulb.position.set(sx, y - 0.23, sz);
      bulb.rotation.x = Math.PI / 2;
      group.add(bulb);
    }
  }
  addTrackRail(-7.6, -6.2, -7.6, 6.2);
  addTrackRail(-7.4, -6.2, 7.4, -6.2);
  addTrackRail(13.2, -6.2, 28.4, -6.2, 5.42);
  addTrackRail(13.2, 6.2, 28.4, 6.2, 5.42);
  addTrackRail(33.8, -6.2, 47.4, -6.2);
  addTrackRail(47.4, -5.2, 47.4, 5.2);

  // ======================== MAIN HALL WALLS & HERO PLAQUE ========================
  addBox(-10.4, 10.4, 0, 5.4, -8.4, -8.0, mainWallMat);
  addBox(-10.4, -10.0, 0, 5.4, -8.0, 8.0, mainWallMat);
  addBox(-10.0, 10.0, 0, 0.24, -8.02, -7.94, walnutMat);
  addBox(-10.02, -9.94, 0, 0.24, -8.0, 8.0, walnutMat);
  addBox(-3.9, 3.9, 1.65, 4.75, -8.0, -7.96, travertineMat, false, true);

  // Pilasters & plants framing Main Hall
  addPilaster(-3.9, -7.9, 0, 5.4);
  addPilaster(3.9, -7.9, 0, 5.4);
  addPilaster(-9.9, -2.1, Math.PI / 2, 5.4);
  addPilaster(-9.9, 2.1, Math.PI / 2, 5.4);
  addMuseumPlanter(-8.9, -6.9);
  addMuseumPlanter(-8.9, 6.9);

  const heroTex = createHeroDedicationTexture(MUSEUM_CONFIG.title, MUSEUM_CONFIG.subtitle);
  const heroPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6.9, 2.07),
    new THREE.MeshBasicMaterial({ map: heroTex, transparent: true })
  );
  heroPanel.position.set(0, 3.68, -7.94);
  group.add(heroPanel);

  // Helper for grand framed archway portals
  function buildGrandArchway(arch, frontMat, backMat, signForward, subForward, signBack, subBack) {
    const midX = (arch.x1 + arch.x2) * 0.5;
    addBox(arch.x1, midX, 0, 5.8, -8.4, arch.zMin, frontMat);
    addBox(arch.x1, midX, 0, 5.8, arch.zMax, 8.4, frontMat);
    addBox(arch.x1, midX, arch.height, 5.8, arch.zMin, arch.zMax, frontMat);
    addBox(midX, arch.x2, 0, 5.8, -8.4, arch.zMin, backMat);
    addBox(midX, arch.x2, 0, 5.8, arch.zMax, 8.4, backMat);
    addBox(midX, arch.x2, arch.height, 5.8, arch.zMin, arch.zMax, backMat);
    // Classical walnut + brass portal moldings
    addBox(arch.x1 - 0.1, arch.x2 + 0.1, 0, arch.height, arch.zMin - 0.16, arch.zMin + 0.08, walnutMat);
    addBox(arch.x1 - 0.1, arch.x2 + 0.1, 0, arch.height, arch.zMax - 0.08, arch.zMax + 0.16, walnutMat);
    addBox(arch.x1 - 0.12, arch.x2 + 0.12, arch.height - 0.14, arch.height + 0.14, arch.zMin - 0.16, arch.zMax + 0.16, walnutMat);
    addBox(arch.x1 - 0.14, arch.x2 + 0.14, arch.height - 0.16, arch.height - 0.11, arch.zMin, arch.zMax, brassMat);

    const s1 = createSignTexture(signForward, subForward, { bg: '#1e1c19', fg: '#f6ebd2', border: '#c9a665' });
    const m1 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.78), new THREE.MeshStandardMaterial({ map: s1, roughness: 0.42 }));
    m1.position.set(arch.x1 - 0.05, arch.height + 0.62, 0);
    m1.rotation.y = -Math.PI / 2;
    group.add(m1);

    const s2 = createSignTexture(signBack, subBack, { bg: '#1e1c19', fg: '#f6ebd2', border: '#c9a665' });
    const m2 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.78), new THREE.MeshStandardMaterial({ map: s2, roughness: 0.42 }));
    m2.position.set(arch.x2 + 0.05, arch.height + 0.62, 0);
    m2.rotation.y = Math.PI / 2;
    group.add(m2);
  }

  buildGrandArchway(
    OPENINGS.archMainTreasures, mainWallMat, treasuresWallMat,
    'WORLD TREASURES', 'Icons & Masterpieces',
    'SUBHAJIT HALL', 'Friendship · 2020'
  );
  buildGrandArchway(
    OPENINGS.archTreasuresWing, treasuresWallMat, wingWallMat,
    'MEMORY WING', 'Outings & Nights · 2021–2022',
    'WORLD TREASURES', 'Icons & Masterpieces'
  );

  // ======================== WORLD TREASURES HALL WALLS ========================
  addBox(10.8, 30.8, 0, 5.8, -8.4, -8.0, treasuresWallMat);
  addBox(10.8, 30.8, 0, 0.28, -8.02, -7.94, darkSteelMat);
  addBox(10.8, 30.8, 5.5, 5.8, -8.02, -7.9, brassMat);
  // Classical marble pilasters framing World Treasures Hall
  addPilaster(12.2, -7.9, 0, 5.8, columnMarbleMat);
  addPilaster(20.8, -7.9, 0, 5.8, columnMarbleMat);
  addPilaster(29.4, -7.9, 0, 5.8, columnMarbleMat);
  addPilaster(29.4, 7.9, Math.PI, 5.8, columnMarbleMat);

  // ======================== MEMORY WING WALLS ========================
  addBox(31.2, 50.0, 0, 5.4, -8.4, -8.0, wingWallMat);
  addBox(49.6, 50.0, 0, 5.4, -8.0, 8.0, wingWallMat);
  addBox(31.6, 49.6, 0, 0.24, -8.02, -7.94, walnutMat);
  addBox(49.54, 49.62, 0, 0.24, -8.0, 8.0, walnutMat);
  addMuseumPlanter(48.5, -6.9);
  addMuseumPlanter(48.5, 6.9);

  // ======================== SOUTH WALL WITH CONTROL ROOM WINDOWS & DOORS ========================
  addBox(-10.4, 3.8, 0, 5.4, 8.0, 8.8, mainWallMat);
  addBox(20.9, 31.2, 0, 5.8, 8.0, 8.8, treasuresWallMat);
  addBox(31.2, 50.0, 0, 5.4, 8.0, 8.8, wingWallMat);
  addBox(3.4, 10.8, 3.8, 5.8, 8.0, 8.8, mainWallMat);
  addBox(10.8, 21.4, 3.8, 5.8, 8.0, 8.8, treasuresWallMat);

  function addWindow(win) {
    const faceMat = win.xMin >= 10.8 ? treasuresWallMat : mainWallMat;
    addBox(win.xMin, win.xMax, 0, win.yBottom, 8.0, 8.8, faceMat);
    addBox(win.xMin, win.xMax, win.yTop, 3.8, 8.0, 8.8, faceMat);
    addBox(win.xMin - 0.04, win.xMax + 0.04, win.yBottom - 0.04, win.yBottom + 0.04, 7.98, 8.82, darkSteelMat);
    addBox(win.xMin - 0.04, win.xMax + 0.04, win.yTop - 0.04, win.yTop + 0.04, 7.98, 8.82, darkSteelMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(win.xMax - win.xMin, win.yTop - win.yBottom), glassMat);
    pane.position.set((win.xMin + win.xMax) / 2, (win.yBottom + win.yTop) / 2, 8.4);
    group.add(pane);
  }
  function addSecurityDoor(door) {
    const faceMat = door.xMin >= 10.8 ? treasuresWallMat : mainWallMat;
    addBox(door.xMin, door.xMax, door.height, 3.8, 8.0, 8.8, faceMat);
    addBox(door.xMin - 0.08, door.xMin + 0.06, 0, door.height, 7.96, 8.84, darkSteelMat);
    addBox(door.xMax - 0.06, door.xMax + 0.08, 0, door.height, 7.96, 8.84, darkSteelMat);
    addBox(door.xMin - 0.08, door.xMax + 0.08, door.height - 0.08, door.height + 0.08, 7.96, 8.84, darkSteelMat);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0x45d3b5 }));
    led.position.set((door.xMin + door.xMax) / 2, door.height + 0.14, 7.96);
    group.add(led);
    const secTex = createSignTexture('CONTROL ROOM', 'Live CCTV Surveillance', {
      bg: '#131920', fg: '#dce6ee', subFg: '#56c5b8', border: '#3c5460'
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.56), new THREE.MeshStandardMaterial({ map: secTex, roughness: 0.35 }));
    sign.position.set((door.xMin + door.xMax) / 2, door.height + 0.54, 7.94);
    sign.rotation.y = Math.PI;
    group.add(sign);
  }
  addBox(5.1, 5.4, 0, 3.8, 8.0, 8.8, darkSteelMat);
  addBox(7.8, 8.1, 0, 3.8, 8.0, 8.8, darkSteelMat);
  addBox(9.6, 10.8, 0, 3.8, 8.0, 8.8, mainWallMat);
  addBox(10.8, 11.4, 0, 3.8, 8.0, 8.8, treasuresWallMat);
  addBox(15.2, 15.6, 0, 3.8, 8.0, 8.8, darkSteelMat);
  addBox(18.0, 18.4, 0, 3.8, 8.0, 8.8, darkSteelMat);

  addWindow(OPENINGS.winMainLeft);
  addSecurityDoor(OPENINGS.mainToControlDoor);
  addWindow(OPENINGS.winMainRight);
  addWindow(OPENINGS.winTreasuresLeft);
  addSecurityDoor(OPENINGS.treasuresToControlDoor);
  addWindow(OPENINGS.winTreasuresRight);

  // ======================== SECURITY CONTROL ROOM SHELL & CONSOLE ========================
  addBox(3.0, 3.4, 0, 3.8, 8.4, 17.4, controlWallMat);
  addBox(21.4, 21.8, 0, 3.8, 8.4, 17.4, controlWallMat);
  addBox(3.0, 21.8, 0, 3.8, 17.0, 17.4, controlWallMat);

  addBox(4.0, 20.8, 3.72, 3.78, 9.6, 9.72, controlStripMat, false, false);
  addBox(4.0, 20.8, 3.72, 3.78, 15.8, 15.92, controlStripMat, false, false);

  const exitTex = createSignTexture('EXIT TO GALLERIES', 'Main Hall  ←  |  →  World Treasures & Memory Wing', {
    bg: '#131920', fg: '#e5edf3', subFg: '#6bc7ba', border: '#355159'
  });
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.58), new THREE.MeshBasicMaterial({ map: exitTex }));
  exitSign.position.set(12.4, 3.25, 8.85);
  group.add(exitSign);

  // Wide Operator Console Desk
  const desk = new THREE.Group();
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.1, 1.2), new THREE.MeshStandardMaterial({ color: 0x262e38, roughness: 0.38, metalness: 0.45 }));
  deskTop.position.set(12.4, 0.78, 13.65);
  desk.add(deskTop);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(10.24, 0.03, 0.03), controlStripMat);
  deskTrim.position.set(12.4, 0.82, 13.05);
  desk.add(deskTrim);
  for (const dx of [-4.5, 0, 4.5]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.95), darkSteelMat);
    leg.position.set(12.4 + dx, 0.375, 13.65);
    desk.add(leg);
  }
  // Keyboard, PTZ joystick & diagnostic monitor (spread wide & angled low to keep all 6 wall feeds clear!)
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.24), new THREE.MeshStandardMaterial({ color: 0x11151a, roughness: 0.5 }));
  kb.position.set(12.4, 0.85, 13.4);
  desk.add(kb);
  const ptzStick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.18, 12), darkSteelMat);
  ptzStick.position.set(13.2, 0.92, 13.45);
  desk.add(ptzStick);

  const diagTex = createSignTexture('ALL SYSTEMS NOMINAL', '6/6 FEEDS LIVE · WORLD TREASURES ACTIVE', {
    width: 512, height: 288, bg: '#0c161b', fg: '#5fd4c2', subFg: '#a8c6c2',
    border: '#2d6864', borderWidth: 4,
    titleFont: '600 32px "JetBrains Mono", monospace',
    subFont: '500 17px "JetBrains Mono", monospace'
  });
  const diagScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.62), new THREE.MeshBasicMaterial({ map: diagTex }));
  diagScreen.position.set(8.15, 1.08, 13.78);
  diagScreen.rotation.order = 'YXZ';
  diagScreen.rotation.y = Math.PI + 0.24;
  diagScreen.rotation.x = -0.32;
  desk.add(diagScreen);

  // Swivel chair tucked cleanly near the desk
  const chBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.06, 10), darkSteelMat);
  chBase.position.set(12.4, 0.08, 12.7);
  const chPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 10), darkSteelMat);
  chPost.position.set(12.4, 0.3, 12.7);
  const chSeat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.1, 0.56), new THREE.MeshStandardMaterial({ color: 0x242b34, roughness: 0.7 }));
  chSeat.position.set(12.4, 0.54, 12.7);
  const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.68, 0.1), new THREE.MeshStandardMaterial({ color: 0x242b34, roughness: 0.7 }));
  chBack.position.set(12.4, 0.88, 12.44);
  desk.add(chBase, chPost, chSeat, chBack);

  // Server rack cabinet
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.45, 3.2), new THREE.MeshStandardMaterial({ color: 0x151a22, roughness: 0.48, metalness: 0.62 }));
  rack.position.set(4.15, 1.225, 13.0);
  desk.add(rack);
  const serverLeds = [];
  for (let i = 0; i < 12; i++) {
    const lMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xf2a649 : 0x45d3b5 });
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.08), lMat);
    dot.position.set(4.64, 0.6 + (i % 6) * 0.28, 12.0 + Math.floor(i / 6) * 1.6);
    desk.add(dot);
    serverLeds.push(lMat);
  }
  group.add(desk);

  // Soft raytraced-style baked AO cove strips along gallery wall-floor junctions
  function addFloorAO(x, z, len, rotY) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.76), aoFloorMat);
    s.rotation.order = 'YXZ';
    s.rotation.y = rotY;
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, 0.004, z);
    group.add(s);
  }
  addFloorAO(0, -7.62, 20.0, 0);
  addFloorAO(-9.62, 0, 16.0, Math.PI / 2);
  addFloorAO(0, 7.62, 20.0, Math.PI);
  addFloorAO(20.8, -7.62, 20.0, 0);
  addFloorAO(20.8, 7.62, 20.0, Math.PI);
  addFloorAO(40.6, -7.62, 18.0, 0);
  addFloorAO(49.22, 0, 16.0, -Math.PI / 2);
  addFloorAO(40.6, 7.62, 18.0, Math.PI);

  return {
    group,
    dayEmissiveRefs,
    serverLeds,
    consoleRadarAnchor: new THREE.Vector3(16.65, 1.08, 13.78)
  };
}
