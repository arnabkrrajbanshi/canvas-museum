import * as THREE from 'three';
import { PHOTOS, getCanvasDimensions } from './photosData.js';
import { MUSEUM_CONFIG } from './config.js';
import {
  createTravertineTexture,
  createPlaqueTexture,
  createContactShadowTexture,
  createSpotlightWashTexture
} from './textures.js';

export function buildArtifactsAndCanvases(scene) {
  const interactables = []; // Clickable / proximity targets: photos, artifacts, dedication, cctv
  const animatedArtifacts = []; // Rotated/pulsed gently each frame
  const wallSpotlights = []; // Only the hero SpotLight stays real-time for crisp performance
  const photoMaterials = []; // Adjusted gently in Evening Spotlight mode

  const travMat = new THREE.MeshStandardMaterial({ map: createTravertineTexture(), roughness: 0.46, metalness: 0.05, envMapIntensity: 0.65 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.42, metalness: 0.08, envMapIntensity: 0.65 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd0ac68, roughness: 0.2, metalness: 0.94, envMapIntensity: 1.55 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x24282e, roughness: 0.34, metalness: 0.36, envMapIntensity: 1.05 });
  const matBoardMat = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.92, envMapIntensity: 0.35 });
  const glassCaseMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2f6,
    transparent: true,
    opacity: 0.16,
    roughness: 0.06,
    metalness: 0.38,
    envMapIntensity: 1.3,
    depthWrite: false
  });
  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const spotWashTex = createSpotlightWashTexture();
  const spotWashMat = new THREE.MeshBasicMaterial({
    map: spotWashTex,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });

  // Helper: museum pedestal with plaque and optional glass vitrine
  function createPedestal(x, z, w, h, d, title, dateLine, description, opts = {}) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    // Base plinth step
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.1, d + 0.18), darkSlateMat);
    base.position.y = 0.05;
    base.receiveShadow = true;
    g.add(base);

    // Main column
    const col = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.1, d), travMat);
    col.position.y = 0.1 + (h - 0.1) / 2;
    col.castShadow = true;
    col.receiveShadow = true;
    g.add(col);

    // Brass collar
    const collar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.04, d + 0.04), brassMat);
    collar.position.y = h - 0.02;
    g.add(collar);

    // Subtle soft floor shadow disc
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.1, d + 1.1), shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.005;
    g.add(sh);

    // Optional glass vitrine
    if (opts.vitrine) {
      const vh = opts.vitrineHeight || 0.95;
      const box = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, vh, d - 0.06), glassCaseMat);
      box.position.y = h + vh / 2;
      g.add(box);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w - 0.06, vh, d - 0.06)),
        new THREE.LineBasicMaterial({ color: 0xb99d64, transparent: true, opacity: 0.45 })
      );
      edges.position.y = h + vh / 2;
      g.add(edges);
    }

    // Small brass caption plaque on front face (+Z by default or custom)
    const pTex = createPlaqueTexture(title, dateLine);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.18),
      new THREE.MeshBasicMaterial({ map: pTex })
    );
    plaque.position.set(0, h - 0.24, d / 2 + 0.01);
    g.add(plaque);

    scene.add(g);

    // Register clickable/proximity hitbox
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.15, h + 1.0, d + 0.15),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(x, (h + 1.0) / 2, z);
    hitMesh.userData.interact = {
      type: opts.type || 'artifact',
      kicker: opts.kicker || 'Permanent Collection',
      title,
      body: description,
      foot: opts.foot || dateLine
    };
    scene.add(hitMesh);
    interactables.push(hitMesh);

    return g;
  }

  // Helper: gallery bench (oak slats + brass/steel legs)
  function createBench(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    for (let i = -2; i <= 2; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.11), walnutMat);
      slat.position.set(0, 0.48, i * 0.145);
      slat.castShadow = true;
      slat.receiveShadow = true;
      g.add(slat);
    }
    for (const lx of [-0.88, 0.88]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.62), darkSlateMat);
      leg.position.set(lx, 0.225, 0);
      leg.castShadow = true;
      g.add(leg);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.66), brassMat);
      brace.position.set(lx, 0.02, 0);
      g.add(brace);
    }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.3), shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.005;
    g.add(sh);
    scene.add(g);
  }

  // Helper: stanchion post with gentle brass cord around centerpiece
  function createStanchionRing(cx, cz, radius, count = 4) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.PI / 4;
      const px = cx + Math.cos(ang) * radius;
      const pz = cz + Math.sin(ang) * radius;
      pts.push(new THREE.Vector3(px, 0.82, pz));

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 14), brassMat);
      base.position.set(px, 0.02, pz);
      scene.add(base);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 10), brassMat);
      post.position.set(px, 0.44, pz);
      scene.add(post);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), brassMat);
      cap.position.set(px, 0.88, pz);
      scene.add(cap);
    }
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x7b2d26, roughness: 0.8 });
    for (let i = 0; i < count; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % count];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y -= 0.14;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.018, 8, false), ropeMat);
      scene.add(rope);
    }
  }

  // ======================== MAIN HALL ARTIFACTS ========================
  // 1. Centerpiece: The Friendship Monument
  {
    const ped = createPedestal(
      0, -2.4, 1.85, 0.96, 1.85,
      'Friendship Monument', 'Centerpiece · Main Hall',
      'Three interlocking brushed-bronze rings orbiting a warm luminous core—created as the centerpiece of The Subhajit Museum to celebrate lasting friendship across distance and time.',
      { kicker: 'Signature Sculpture · Main Hall', foot: 'Brushed bronze, travertine & warm glass' }
    );
    const knotGroup = new THREE.Group();
    knotGroup.position.y = 1.98;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffc966, emissiveIntensity: 0.85, roughness: 0.2 })
    );
    knotGroup.add(core);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46 + i * 0.12, 0.032, 16, 48), brassMat);
      ring.rotation.x = i * 0.85;
      ring.rotation.y = i * 1.1;
      ring.castShadow = true;
      knotGroup.add(ring);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.65, 16), darkSlateMat);
    stem.position.y = 1.28;
    ped.add(stem);
    ped.add(knotGroup);
    animatedArtifacts.push({ obj: knotGroup, type: 'orbit', speed: 0.35 });
    createStanchionRing(0, -2.4, 1.62, 4);

    // Dedicated warm spotlight washing the Hero Dedication Wall ("THE SUBHAJIT MUSEUM")
    const heroTarget = new THREE.Object3D();
    heroTarget.position.set(0, 3.1, -7.95);
    scene.add(heroTarget);
    const heroSpot = new THREE.SpotLight(0xfff0cf, 2.2, 12, Math.PI / 3.4, 0.65, 1.2);
    heroSpot.position.set(0, 4.65, -4.6);
    heroSpot.target = heroTarget;
    scene.add(heroSpot);
    wallSpotlights.push(heroSpot);
  }

  // 2. Wayfinder Armillary Sphere (Main Hall NW)
  {
    const ped = createPedestal(
      -5.2, -3.5, 0.95, 1.05, 0.95,
      'Wayfinder Armillary', 'Artifact · Journeys',
      'A tilted brass armillary sphere enclosed in glass—representing open roads, river bridges, and every shared journey documented in the 2020 collection.',
      { vitrine: true, vitrineHeight: 0.95 }
    );
    const arm = new THREE.Group();
    arm.position.y = 1.52;
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 10, 36), brassMat);
      r.rotation.x = i * (Math.PI / 4);
      r.rotation.y = i * 0.5;
      arm.add(r);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), darkSlateMat);
    arm.add(center);
    ped.add(arm);
    animatedArtifacts.push({ obj: arm, type: 'spinY', speed: 0.45 });
  }

  // 3. Chronicle Monolith (Main Hall NE)
  {
    const ped = createPedestal(
      5.2, -3.5, 0.95, 1.05, 0.95,
      'Chronicle Monolith', 'Artifact · Layers of Time',
      'Stacked obsidian blocks separated by brushed-brass spacers, symbolizing layers of memories stacked year after year.'
    );
    const stack = new THREE.Group();
    stack.position.y = 1.08;
    for (let i = 0; i < 5; i++) {
      const size = 0.52 - i * 0.06;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(size, 0.14, size), i % 2 === 0 ? darkSlateMat : brassMat);
      slab.position.y = i * 0.155 + 0.07;
      slab.rotation.y = i * 0.28;
      slab.castShadow = true;
      stack.add(slab);
    }
    ped.add(stack);
    animatedArtifacts.push({ obj: stack, type: 'spinY', speed: 0.18 });
  }

  // 4. Moments Kept Hourglass (Main Hall SW)
  {
    const ped = createPedestal(
      -5.2, 2.8, 0.92, 1.05, 0.92,
      'Moments Kept', 'Artifact · Hourglass',
      'A double-bulb glass and brass hourglass celebrating moments held still in photographs long after the day has passed.',
      { vitrine: true, vitrineHeight: 0.88 }
    );
    const hg = new THREE.Group();
    hg.position.y = 1.46;
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 18), brassMat);
    capBot.position.y = -0.34;
    const capTop = capBot.clone();
    capTop.position.y = 0.34;
    hg.add(capBot, capTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.68, 8), brassMat);
      rod.position.set(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17);
      hg.add(rod);
    }
    const bulbMat = new THREE.MeshPhysicalMaterial({ color: 0xfff5e4, transparent: true, opacity: 0.42, roughness: 0.05 });
    const topCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 18), bulbMat);
    topCone.rotation.x = Math.PI;
    topCone.position.y = 0.15;
    const botCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 18), bulbMat);
    botCone.position.y = -0.15;
    const sand = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.15, 16), new THREE.MeshStandardMaterial({ color: 0xd9b77a, roughness: 0.9 }));
    sand.position.y = -0.24;
    hg.add(topCone, botCone, sand);
    ped.add(hg);
  }

  // 5. Subhajit Dedication Lectern Podium near entrance
  {
    const px = -2.5, pz = 4.5;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.75), darkSlateMat);
    base.position.set(px, 0.04, pz);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.02, 0.24), walnutMat);
    stem.position.set(px, 0.59, pz);
    stem.castShadow = true;
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.5), brassMat);
    topPlate.position.set(px, 1.12, pz);
    topPlate.rotation.x = 0.35;
    const cardTex = createPlaqueTexture(MUSEUM_CONFIG.dedication.title, 'READ DEDICATION');
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.38),
      new THREE.MeshBasicMaterial({ map: cardTex })
    );
    card.position.set(px, 1.155, pz + 0.015);
    card.rotation.x = -Math.PI / 2 + 0.35;
    scene.add(base, stem, topPlate, card);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(px, 0.8, pz);
    hit.userData.interact = {
      type: 'dedication',
      ...MUSEUM_CONFIG.dedication
    };
    scene.add(hit);
    interactables.push(hit);
  }

  // Benches in Main Hall
  createBench(-2.8, 1.25, 0);
  createBench(2.8, 1.25, 0);

  // ======================== MEMORY WING ARTIFACTS ========================
  // 1. Centerpiece: Celestial Memory Globe
  {
    const ped = createPedestal(
      19.8, 0, 1.9, 0.96, 1.9,
      'Celestial Memory Globe', 'Centerpiece · Memory Wing',
      'A translucent glass globe framed by rotating brass meridian rings, linking every outing and evening across the 2021–2022 wing.',
      { kicker: 'Signature Sculpture · Memory Wing', foot: 'Illuminated glass & spun brass' }
    );
    const gl = new THREE.Group();
    gl.position.y = 1.92;
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 28, 28),
      new THREE.MeshStandardMaterial({ color: 0x3b687d, emissive: 0x1b3a4a, emissiveIntensity: 0.4, roughness: 0.25, metalness: 0.35, wireframe: false })
    );
    gl.add(sphere);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 14, 48), brassMat);
    const ring2 = ring1.clone();
    ring2.rotation.x = Math.PI / 2;
    const ring3 = ring1.clone();
    ring3.rotation.y = Math.PI / 2;
    gl.add(ring1, ring2, ring3);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.56, 14), darkSlateMat);
    stand.position.y = 1.24;
    ped.add(stand, gl);
    animatedArtifacts.push({ obj: gl, type: 'spinY', speed: 0.28 });
    createStanchionRing(19.8, 0, 1.65, 4);
  }

  // 2. Vintage DSLR Camera Relic (paired near "Through the Viewfinder")
  {
    const ped = createPedestal(
      15.0, -4.0, 0.95, 1.05, 0.95,
      'Camera Relic', 'Artifact · Photography',
      'A tribute to the cameras and phones that turned ordinary afternoons into lasting museum pieces—placed beside "Through the Viewfinder" (Jun 2022).',
      { vitrine: true, vitrineHeight: 0.78 }
    );
    const cam = new THREE.Group();
    cam.position.set(0, 1.28, 0);
    cam.rotation.y = -0.35;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.2), darkSlateMat);
    const hump = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.16), darkSlateMat);
    hump.position.set(0, 0.17, 0.01);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.3, metalness: 0.6 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.01, 0.16);
    const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 10, 24), brassMat);
    lensRing.position.set(0, -0.01, 0.22);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.095, 22), new THREE.MeshStandardMaterial({ color: 0x2d6888, roughness: 0.08, metalness: 0.9 }));
    glass.position.set(0, -0.01, 0.275);
    const shutter = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12), brassMat);
    shutter.position.set(0.14, 0.155, 0.04);
    cam.add(body, hump, lens, lensRing, glass, shutter);
    ped.add(cam);
    animatedArtifacts.push({ obj: cam, type: 'oscillateY', speed: 0.5, baseRot: -0.35 });
  }

  // 3. Night Beacon Lantern (near "Under the Floodlights")
  {
    const ped = createPedestal(
      24.3, 3.1, 0.92, 1.05, 0.92,
      'Night Beacon', 'Artifact · After Dark',
      'A geometric brass lantern casting a soft warm glow in honor of the late-evening field lights and night hangouts of 2022.'
    );
    const lan = new THREE.Group();
    lan.position.y = 1.38;
    const coreMat = new THREE.MeshStandardMaterial({ color: 0xfff0c4, emissive: 0xffba52, emissiveIntensity: 1.25, roughness: 0.35 });
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.44, 6),
      coreMat
    );
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 6), brassMat);
    topCap.position.y = 0.29;
    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 6), brassMat);
    botCap.position.y = -0.25;
    lan.add(core, topCap, botCap);
    ped.add(lan);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), spotWashMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.012;
    ped.add(halo);
    animatedArtifacts.push({ obj: coreMat, type: 'emissivePulse', base: 1.25 });
  }

  // 4. Vinyl & Walnut Display
  {
    const ped = createPedestal(
      24.3, -4.0, 0.92, 1.05, 0.92,
      'Evening Vinyl', 'Artifact · Soundtrack',
      'A matte vinyl pressing mounted on walnut and brass—a nod to the music and conversations that filled long evenings together.'
    );
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.018, 36), new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.22, metalness: 0.4 }));
    disc.rotation.x = Math.PI / 2 - 0.18;
    disc.position.set(0, 1.4, 0);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xa84d3b, roughness: 0.6 }));
    label.rotation.x = Math.PI / 2 - 0.18;
    label.position.set(0, 1.4, 0);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.16), walnutMat);
    stand.position.set(0, 1.09, 0.04);
    ped.add(stand, disc, label);
    animatedArtifacts.push({ obj: disc, type: 'spinZ', speed: 0.4 });
  }

  // 5. Savin Arch Trophy
  {
    const ped = createPedestal(
      15.0, 3.1, 0.92, 1.05, 0.92,
      'The Archway', 'Artifact · 2022 Outing',
      'A miniature sculptural arch inspired by the April 2022 trip to Savin Kingdom.',
      { vitrine: true, vitrineHeight: 0.78 }
    );
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 12, 32, Math.PI), brassMat);
    arch.position.set(0, 1.08, 0);
    arch.castShadow = true;
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.28), darkSlateMat);
    baseSlab.position.set(0, 1.08, 0);
    ped.add(baseSlab, arch);
  }

  createBench(19.8, -4.05, 0);
  createBench(19.8, 4.05, 0);

  // ======================== 15 FRAMED WALL CANVASES ========================
  const loader = new THREE.TextureLoader();

  PHOTOS.forEach((photo, index) => {
    const { w, h } = getCanvasDimensions(photo);
    const framePad = 0.11; // Mat border around image
    const moldThick = 0.065; // Frame molding width
    const frameDepth = 0.08;

    const frameGroup = new THREE.Group();
    frameGroup.position.set(photo.wall.x, photo.wall.y, photo.wall.z);
    frameGroup.rotation.y = photo.wall.rotY;

    // Backing / drop-shadow frame box
    const outerW = w + framePad * 2 + moldThick * 2;
    const outerH = h + framePad * 2 + moldThick * 2;

    const frameMat = photo.frameStyle === 'brass' ? brassMat : walnutMat;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(outerW, outerH, frameDepth), frameMat);
    backing.castShadow = true;
    backing.receiveShadow = true;
    frameGroup.add(backing);

    // Inner archival mat board
    const matPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(w + framePad * 2, h + framePad * 2),
      matBoardMat
    );
    matPlane.position.z = frameDepth / 2 + 0.004;
    frameGroup.add(matPlane);

    // Artwork canvas mesh (subtle emissiveMap keeps photos luminous in Evening mode with zero SpotLight cost!)
    const photoMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff5e4,
      emissiveIntensity: 0.14,
      roughness: 0.72,
      metalness: 0.02
    });
    photoMaterials.push(photoMat);
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
    artMesh.position.z = frameDepth / 2 + 0.009;
    frameGroup.add(artMesh);

    loader.load(
      photo.file,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        photoMat.map = tex;
        photoMat.emissiveMap = tex;
        photoMat.needsUpdate = true;
      },
      undefined,
      (err) => {
        console.warn('Failed to load photo texture:', photo.file, err);
      }
    );

    // Museum plaque beneath frame
    const pTex = createPlaqueTexture(photo.title, photo.date);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.21),
      new THREE.MeshBasicMaterial({ map: pTex })
    );
    plaque.position.set(0, -(outerH / 2 + 0.24), 0.01);
    frameGroup.add(plaque);

    // Warm gallery picture rail light bar above canvas
    const picLight = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * 0.75, 1.0), 0.045, 0.09), brassMat);
    picLight.position.set(0, outerH / 2 + 0.14, 0.16);
    frameGroup.add(picLight);

    // Soft additive spotlight wash decal on the wall (replaces heavy real-time SpotLight!)
    const wash = new THREE.Mesh(
      new THREE.PlaneGeometry(outerW + 1.9, outerH + 1.85),
      spotWashMat
    );
    wash.position.set(0, 0.16, -0.06);
    frameGroup.add(wash);

    scene.add(frameGroup);

    // Raycast hit target
    const hit = new THREE.Mesh(
      new THREE.PlaneGeometry(outerW + 0.12, outerH + 0.3),
      hitMat
    );
    hit.position.set(0, -0.05, frameDepth / 2 + 0.04);
    hit.userData.interact = {
      type: 'photo',
      photoIndex: index,
      photo
    };
    frameGroup.add(hit);
    interactables.push(hit);
  });

  return { interactables, animatedArtifacts, wallSpotlights, photoMaterials, spotWashMat };
}
