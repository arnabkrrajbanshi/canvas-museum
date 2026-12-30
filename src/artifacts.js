import * as THREE from 'three';
import { PHOTOS, getCanvasDimensions } from './photosData.js';
import { MUSEUM_CONFIG } from './config.js';
import {
  createTravertineTexture,
  createCalacattaMarbleTexture,
  createRosettaStoneTexture,
  createMingPorcelainTexture,
  createFabergeEggTexture,
  createPlaqueTexture,
  createContactShadowTexture,
  createSpotlightWashTexture
} from './textures.js';

export function buildArtifactsAndCanvases(scene) {
  const interactables = [];
  const animatedArtifacts = [];
  const wallSpotlights = [];
  const photoMaterials = [];

  // Curated hyper-realistic PBR materials
  const travMat = new THREE.MeshStandardMaterial({ map: createTravertineTexture(), roughness: 0.44, metalness: 0.05, envMapIntensity: 0.68 });
  const marbleMat = new THREE.MeshStandardMaterial({ map: createCalacattaMarbleTexture(1, 1), roughness: 0.22, metalness: 0.04, envMapIntensity: 0.85 });
  const whiteCarraraMat = new THREE.MeshStandardMaterial({ color: 0xf0ece3, roughness: 0.34, metalness: 0.02, envMapIntensity: 0.65 });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd0b082, roughness: 0.48, metalness: 0.08, envMapIntensity: 0.72 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b291d, roughness: 0.38, metalness: 0.08, envMapIntensity: 0.65 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4b06b, roughness: 0.18, metalness: 0.94, envMapIntensity: 1.6 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c549, roughness: 0.14, metalness: 0.98, envMapIntensity: 1.85 });
  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x183c82, roughness: 0.24, metalness: 0.28, envMapIntensity: 1.1 });
  const turquoiseMat = new THREE.MeshStandardMaterial({ color: 0x2ba3a0, roughness: 0.28, metalness: 0.2 });
  const carnelianMat = new THREE.MeshStandardMaterial({ color: 0xa83829, roughness: 0.28, metalness: 0.15 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x6b181c, roughness: 0.92 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x241d19, roughness: 0.46, metalness: 0.08, envMapIntensity: 0.6 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.32, metalness: 0.38, envMapIntensity: 1.1 });
  const matBoardMat = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.92, envMapIntensity: 0.35 });
  const glassCaseMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2f6, transparent: true, opacity: 0.15, roughness: 0.06, metalness: 0.42,
    envMapIntensity: 1.35, depthWrite: false
  });
  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const spotWashTex = createSpotlightWashTexture();
  const spotWashMat = new THREE.MeshBasicMaterial({
    map: spotWashTex, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });

  function createPedestal(x, z, w, h, d, title, dateLine, description, opts = {}) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const colMat = opts.dark ? darkSlateMat : (opts.marble ? marbleMat : travMat);

    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.1, d + 0.2), darkSlateMat);
    base.position.y = 0.05;
    base.receiveShadow = true;
    g.add(base);

    const col = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.1, d), colMat);
    col.position.y = 0.1 + (h - 0.1) / 2;
    col.castShadow = true;
    col.receiveShadow = true;
    g.add(col);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.04, d + 0.04), opts.gold ? goldMat : brassMat);
    collar.position.y = h - 0.02;
    g.add(collar);

    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.15, d + 1.15), shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.005;
    g.add(sh);

    if (opts.vitrine) {
      const vh = opts.vitrineHeight || 0.95;
      const box = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, vh, d - 0.06), glassCaseMat);
      box.position.y = h + vh / 2;
      g.add(box);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w - 0.06, vh, d - 0.06)),
        new THREE.LineBasicMaterial({ color: 0xc9a868, transparent: true, opacity: 0.48 })
      );
      edges.position.y = h + vh / 2;
      g.add(edges);
    }

    const pTex = createPlaqueTexture(title, dateLine);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.19), new THREE.MeshBasicMaterial({ map: pTex }));
    plaque.position.set(0, h - 0.24, d / 2 + 0.01);
    g.add(plaque);
    if (opts.doublePlaque) {
      const plaqueBack = plaque.clone();
      plaqueBack.position.z = -(d / 2 + 0.01);
      plaqueBack.rotation.y = Math.PI;
      g.add(plaqueBack);
    }

    scene.add(g);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, h + 1.15, d + 0.2), hitMat);
    hit.position.set(x, (h + 1.15) / 2, z);
    hit.userData.interact = {
      type: opts.type || 'artifact',
      kicker: opts.kicker || 'Permanent Collection',
      title,
      body: description,
      foot: opts.foot || dateLine
    };
    scene.add(hit);
    interactables.push(hit);
    return g;
  }

  // Tufted leather & brushed brass Louvre-style gallery bench
  function createBench(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 0.78), leatherMat);
    cushion.position.y = 0.46;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    g.add(cushion);
    // Subtle tufting channels
    for (let i = -2; i <= 2; i++) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.79), new THREE.MeshStandardMaterial({ color: 0x110e0c, roughness: 0.9 }));
      seam.position.set(i * 0.42, 0.53, 0);
      g.add(seam);
    }
    const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 0.72), brassMat);
    baseFrame.position.y = 0.37;
    g.add(baseFrame);
    for (const lx of [-0.96, 0.96]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.62), darkSlateMat);
      leg.position.set(lx, 0.18, 0);
      leg.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.66), brassMat);
      foot.position.set(lx, 0.015, 0);
      g.add(leg, foot);
    }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.35), shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.005;
    g.add(sh);
    scene.add(g);
  }

  function createStanchionRing(cx, cz, radius, count = 4) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.PI / 4;
      const px = cx + Math.cos(ang) * radius;
      const pz = cz + Math.sin(ang) * radius;
      pts.push(new THREE.Vector3(px, 0.82, pz));
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 14), brassMat);
      base.position.set(px, 0.02, pz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 10), brassMat);
      post.position.set(px, 0.44, pz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), brassMat);
      cap.position.set(px, 0.88, pz);
      scene.add(base, post, cap);
    }
    for (let i = 0; i < count; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % count];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y -= 0.14;
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 14, 0.02, 8, false), velvetMat));
    }
  }

  // ======================== MAIN HALL — SUBHAJIT HALL ========================
  {
    const ped = createPedestal(
      0, -2.4, 1.9, 0.96, 1.9,
      'Friendship Monument', 'Centerpiece · Main Hall',
      'Three interlocking brushed-bronze rings orbiting a warm luminous core—the centerpiece of The Subhajit Museum celebrating lasting friendship across time.',
      { kicker: 'Signature Sculpture · Subhajit Hall', foot: 'Brushed bronze, travertine & warm glass', doublePlaque: true }
    );
    const knot = new THREE.Group();
    knot.position.y = 2.02;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffc864, emissiveIntensity: 0.92, roughness: 0.18 })
    );
    knot.add(core);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46 + i * 0.12, 0.032, 16, 48), brassMat);
      ring.rotation.x = i * 0.85;
      ring.rotation.y = i * 1.1;
      knot.add(ring);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.68, 16), darkSlateMat);
    stem.position.y = 1.3;
    ped.add(stem, knot);
    animatedArtifacts.push({ obj: knot, type: 'orbit', speed: 0.35 });
    createStanchionRing(0, -2.4, 1.68, 4);

    // Hero Wall dedicated real-time SpotLight
    const heroTarget = new THREE.Object3D();
    heroTarget.position.set(0, 3.25, -7.95);
    scene.add(heroTarget);
    const heroSpot = new THREE.SpotLight(0xfff0cf, 2.6, 13, Math.PI / 3.2, 0.65, 1.2);
    heroSpot.position.set(0, 4.95, -4.4);
    heroSpot.target = heroTarget;
    scene.add(heroSpot);
    wallSpotlights.push(heroSpot);
  }

  // Wayfinder Armillary
  {
    const ped = createPedestal(
      -5.2, -3.5, 0.96, 1.05, 0.96,
      'Wayfinder Armillary', 'Artifact · Journeys',
      'A tilted brass armillary sphere enclosed in glass—representing open roads, river bridges, and shared journeys.',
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
    arm.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), darkSlateMat));
    ped.add(arm);
    animatedArtifacts.push({ obj: arm, type: 'spinY', speed: 0.42 });
  }

  // Chronicle Monolith
  {
    const ped = createPedestal(
      5.2, -3.5, 0.96, 1.05, 0.96,
      'Chronicle Monolith', 'Artifact · Layers of Time',
      'Stacked obsidian blocks separated by brushed-brass spacers symbolizing memories built year after year.'
    );
    const stack = new THREE.Group();
    stack.position.y = 1.08;
    for (let i = 0; i < 5; i++) {
      const s = 0.52 - i * 0.06;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(s, 0.14, s), i % 2 === 0 ? darkSlateMat : brassMat);
      slab.position.y = i * 0.155 + 0.07;
      slab.rotation.y = i * 0.28;
      stack.add(slab);
    }
    ped.add(stack);
    animatedArtifacts.push({ obj: stack, type: 'spinY', speed: 0.18 });
  }

  // Moments Kept Hourglass
  {
    const ped = createPedestal(
      -5.2, 2.8, 0.92, 1.05, 0.92,
      'Moments Kept', 'Artifact · Hourglass',
      'A double-bulb glass and brass hourglass celebrating moments held still in photographs long after the day has passed.',
      { vitrine: true, vitrineHeight: 0.88 }
    );
    const hg = new THREE.Group();
    hg.position.y = 1.46;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 18), brassMat);
    cap.position.y = -0.34;
    const capTop = cap.clone(); capTop.position.y = 0.34;
    hg.add(cap, capTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.68, 8), brassMat);
      rod.position.set(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17);
      hg.add(rod);
    }
    const topCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 16), glassCaseMat);
    topCone.rotation.x = Math.PI; topCone.position.y = 0.15;
    const botCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 16), glassCaseMat);
    botCone.position.y = -0.15;
    const sand = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.15, 14), new THREE.MeshStandardMaterial({ color: 0xd9b77a, roughness: 0.9 }));
    sand.position.y = -0.24;
    hg.add(topCone, botCone, sand);
    ped.add(hg);
  }

  // Subhajit Dedication Lectern
  {
    const px = -2.5, pz = 4.55;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.76), darkSlateMat);
    base.position.set(px, 0.04, pz);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.04, 0.24), walnutMat);
    stem.position.set(px, 0.6, pz);
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.52), brassMat);
    topPlate.position.set(px, 1.14, pz);
    topPlate.rotation.x = 0.35;
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 0.39),
      new THREE.MeshBasicMaterial({ map: createPlaqueTexture(MUSEUM_CONFIG.dedication.title, 'READ DEDICATION') })
    );
    card.position.set(px, 1.175, pz + 0.016);
    card.rotation.x = -Math.PI / 2 + 0.35;
    scene.add(base, stem, topPlate, card);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 0.95), hitMat);
    hit.position.set(px, 0.82, pz);
    hit.userData.interact = { type: 'dedication', ...MUSEUM_CONFIG.dedication };
    scene.add(hit);
    interactables.push(hit);
  }

  createBench(-2.85, 1.25, 0);
  createBench(2.85, 1.25, 0);

  // ======================== WORLD TREASURES HALL (WORLD-FAMOUS 3D ARTIFACTS!) ========================
  // 1. GOLDEN MASK OF TUTANKHAMUN (Hero Centerpiece Showcase!)
  {
    const ped = createPedestal(
      20.8, 0, 1.95, 0.98, 1.95,
      'Mask of Tutankhamun', 'Egypt · c. 1323 BCE',
      'Tribute sculptural study of Pharaoh Tutankhamun’s iconic funerary mask, crafted from gold with alternating lapis-blue nemes headdress stripes, sacred cobra uraeus, braided beard, and jeweled usekh collar (Egyptian Museum, Cairo).',
      { kicker: 'World Treasures · Ancient Egypt', foot: 'Replica Study · Gold, lapis & glass inlay', dark: true, gold: true, vitrine: true, vitrineHeight: 1.38, doublePlaque: true }
    );
    const mask = new THREE.Group();
    mask.position.y = 1.64;

    // Jeweled broad collar (usekh)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 0.32, 28, 1, false, -Math.PI * 0.65, Math.PI * 1.3), goldMat);
    collar.position.set(0, -0.34, 0.02);
    mask.add(collar);
    [turquoiseMat, carnelianMat, lapisMat, goldMat].forEach((m, i) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.35 + i * 0.052, 0.018, 8, 28, Math.PI * 1.15), m);
      band.position.set(0, -0.22 - i * 0.068, 0.04);
      band.rotation.x = Math.PI / 2 + 0.36;
      band.rotation.z = -Math.PI * 0.075;
      mask.add(band);
    });

    // Nemes headdress crown & side lappets with blue-lapis stripes
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 22), goldMat);
    crown.scale.set(1.06, 1.12, 0.95);
    crown.position.set(0, 0.24, -0.02);
    mask.add(crown);
    for (let side of [-1, 1]) {
      const lappet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.22), goldMat);
      lappet.position.set(side * 0.32, -0.02, -0.02);
      lappet.rotation.z = side * 0.14;
      mask.add(lappet);
      // Lapis stripes across headdress flaps
      for (let s = 0; s < 5; s++) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 0.23), lapisMat);
        stripe.position.set(side * 0.32, 0.22 - s * 0.11, -0.02);
        stripe.rotation.z = side * 0.14;
        mask.add(stripe);
      }
    }
    // Forehead brow stripes
    for (let s = 0; s < 4; s++) {
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.28 + s * 0.012, 0.022, 8, 24, Math.PI), lapisMat);
      brow.position.set(0, 0.35 + s * 0.05, 0.06);
      brow.rotation.y = Math.PI;
      brow.rotation.x = -0.35;
      mask.add(brow);
    }

    // Golden face mask
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.235, 28, 24), goldMat);
    face.scale.set(0.86, 1.12, 0.72);
    face.position.set(0, 0.14, 0.14);
    mask.add(face);
    // Kohl-lined eyes & inlaid lapis eyebrows
    const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.05 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), eyeWhite);
      eye.scale.set(1.3, 0.65, 0.45);
      eye.position.set(s * 0.08, 0.2, 0.285);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), pupilMat);
      pupil.position.set(s * 0.08, 0.2, 0.3);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.02), lapisMat);
      brow.position.set(s * 0.08, 0.245, 0.288);
      brow.rotation.z = s * -0.08;
      mask.add(eye, pupil, brow);
    }
    // Nose bridge
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.095, 8), goldMat);
    nose.position.set(0, 0.135, 0.305);
    nose.rotation.x = 0.25;
    mask.add(nose);
    // Cobra Uraeus (front crest)
    const cobra = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 10, 18, Math.PI * 1.4), goldMat);
    cobra.position.set(0, 0.4, 0.29);
    cobra.rotation.y = Math.PI / 2;
    mask.add(cobra);
    // Braided pharaoh beard
    const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.32, 12), lapisMat);
    beard.position.set(0, -0.18, 0.25);
    beard.rotation.x = -0.22;
    mask.add(beard);
    const beardTip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.05, 12), goldMat);
    beardTip.position.set(0, -0.33, 0.285);
    beardTip.rotation.x = -0.22;
    mask.add(beardTip);

    // Subtle mounting plinth inside vitrine
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.16, 20), velvetMat);
    mount.position.y = 1.06;
    ped.add(mount, mask);
    animatedArtifacts.push({ obj: mask, type: 'oscillateY', speed: 0.28, baseRot: 0 });
    createStanchionRing(20.8, 0, 1.82, 4);

    // Dedicated warm golden spotlight on Tutankhamun Showcase
    const tutTarget = new THREE.Object3D();
    tutTarget.position.set(20.8, 1.65, 0);
    scene.add(tutTarget);
    const tutSpot = new THREE.SpotLight(0xffe19c, 2.8, 11, Math.PI / 4.2, 0.6, 1.2);
    tutSpot.position.set(20.8, 5.4, 2.2);
    tutSpot.target = tutTarget;
    scene.add(tutSpot);
    wallSpotlights.push(tutSpot);
  }

  // 2. THE ROSETTA STONE (196 BCE)
  {
    const ped = createPedestal(
      15.2, -3.8, 1.25, 0.88, 0.95,
      'The Rosetta Stone', 'Egypt · 196 BCE',
      'Granodiorite stele inscribed in three scripts—Egyptian Hieroglyphs, Demotic script, and Ancient Greek—the key that unlocked the translation of ancient Egyptian writing (British Museum, London).',
      { kicker: 'World Treasures · Epigraphy', foot: 'Replica Study · Inscribed granodiorite', dark: true }
    );
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x303338, roughness: 0.72, metalness: 0.12 });
    const faceMat = new THREE.MeshStandardMaterial({ map: createRosettaStoneTexture(), roughness: 0.65, metalness: 0.08 });
    const stele = new THREE.Group();
    stele.position.set(0, 1.48, 0.04);
    stele.rotation.x = -0.14;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.22, 0.22), stoneMat);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.18), faceMat);
    face.position.z = 0.114;
    stele.add(body, face);
    // Steel easel cradle
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.36), darkSlateMat);
    brace.position.set(0, 0.92, 0.1);
    ped.add(brace, stele);
  }

  // 3. ASHOKA LION CAPITAL (Sarnath, India, c. 250 BCE)
  {
    const ped = createPedestal(
      26.3, -3.8, 1.25, 0.96, 1.25,
      'Ashoka Lion Capital', 'Sarnath, India · c. 250 BCE',
      'National Emblem of India—four majestic Asiatic lions standing back-to-back atop a circular abacus carved with the Dharma Chakra wheel and inverted lotus bell (Sarnath Museum, India).',
      { kicker: 'World Treasures · Ancient India', foot: 'Replica Study · Polished sandstone & gilt', marble: true, gold: true }
    );
    const cap = new THREE.Group();
    cap.position.y = 0.98;
    // Inverted lotus bell base
    const bellPts = [
      new THREE.Vector2(0.42, 0), new THREE.Vector2(0.38, 0.12),
      new THREE.Vector2(0.28, 0.28), new THREE.Vector2(0.22, 0.38), new THREE.Vector2(0.28, 0.4)
    ];
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 24), sandstoneMat);
    cap.add(bell);
    // Circular abacus drum
    const abacus = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 28), sandstoneMat);
    abacus.position.y = 0.51;
    cap.add(abacus);
    // 4 sculpted Dharma Chakra wheels around the abacus
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 8, 20), goldMat);
      wheel.position.set(Math.sin(a) * 0.385, 0.51, Math.cos(a) * 0.385);
      wheel.rotation.y = a;
      cap.add(wheel);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), goldMat);
      hub.position.copy(wheel.position);
      cap.add(hub);
    }
    // 4 outward-facing seated lions back-to-back
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const lion = new THREE.Group();
      lion.position.set(Math.sin(a) * 0.18, 0.85, Math.cos(a) * 0.18);
      lion.rotation.y = a;
      const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 12), sandstoneMat);
      chest.rotation.x = 0.12;
      const mane = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), sandstoneMat);
      mane.position.set(0, 0.16, 0.03);
      mane.scale.set(1.0, 1.05, 0.92);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), sandstoneMat);
      head.position.set(0, 0.18, 0.12);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.07), sandstoneMat);
      snout.position.set(0, 0.16, 0.19);
      lion.add(chest, mane, head, snout);
      cap.add(lion);
    }
    // Subtle crowning Dharma wheel aura ring
    ped.add(cap);
    animatedArtifacts.push({ obj: cap, type: 'spinY', speed: 0.14 });
  }

  // 4. IMPERIAL MING BLUE-AND-WHITE PORCELAIN VASE (China, 15th c.)
  {
    const ped = createPedestal(
      15.2, 3.8, 0.98, 1.0, 0.98,
      'Ming Porcelain Vase', 'China · 15th Century',
      'Cobalt blue-and-white baluster porcelain vessel glazed with scrolling peonies, lotus petals, and ruyi cloud motifs—an icon of Ming Dynasty ceramic craftsmanship.',
      { kicker: 'World Treasures · Imperial China', foot: 'Replica Study · Cobalt glazed porcelain', marble: true, vitrine: true, vitrineHeight: 1.08 }
    );
    const vasePts = [
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.15, 0.0), new THREE.Vector2(0.16, 0.06),
      new THREE.Vector2(0.14, 0.16), new THREE.Vector2(0.24, 0.36), new THREE.Vector2(0.28, 0.56),
      new THREE.Vector2(0.24, 0.72), new THREE.Vector2(0.11, 0.8), new THREE.Vector2(0.10, 0.9),
      new THREE.Vector2(0.14, 0.96), new THREE.Vector2(0.12, 0.97)
    ];
    const vaseMat = new THREE.MeshStandardMaterial({
      map: createMingPorcelainTexture(), roughness: 0.1, metalness: 0.08, envMapIntensity: 1.45
    });
    const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 36), vaseMat);
    vase.position.y = 1.01;
    ped.add(vase);
    animatedArtifacts.push({ obj: vase, type: 'spinY', speed: 0.22 });
  }

  // 5. IMPERIAL FABERGÉ CORONATION EGG (1897)
  {
    const ped = createPedestal(
      26.3, 3.8, 0.95, 1.05, 0.95,
      'Imperial Fabergé Egg', 'St. Petersburg · 1897',
      'Jeweled Easter egg tribute celebrating intricate guilloché amber-gold enamel and diamond-trellis latticework resting atop a crimson velvet cushion.',
      { kicker: 'World Treasures · Decorative Arts', foot: 'Replica Study · Enamel & gilt bronze', dark: true, gold: true, vitrine: true, vitrineHeight: 0.86 }
    );
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.12, 20), velvetMat);
    cushion.position.y = 1.11;
    const eggPts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const y = t * 0.44;
      const r = Math.sin(t * Math.PI) * (0.165 - t * 0.028);
      eggPts.push(new THREE.Vector2(Math.max(0.002, r), y));
    }
    const eggMat = new THREE.MeshStandardMaterial({
      map: createFabergeEggTexture(), roughness: 0.16, metalness: 0.72, envMapIntensity: 1.5
    });
    const egg = new THREE.Mesh(new THREE.LatheGeometry(eggPts, 32), eggMat);
    egg.position.y = 1.24;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.14, 16), goldMat);
    stand.position.y = 1.2;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.05, metalness: 0.9 }));
    finial.position.y = 1.7;
    ped.add(cushion, stand, egg, finial);
    animatedArtifacts.push({ obj: egg, type: 'spinY', speed: 0.35 });
  }

  // 6. ANTIKYTHERA MECHANISM (Ancient Greece, c. 100 BCE)
  {
    const ped = createPedestal(
      20.8, -5.8, 0.95, 1.05, 0.95,
      'Antikythera Mechanism', 'Greece · c. 100 BCE',
      'Known as the world’s oldest analog computer—interlocking bronze gears built by ancient Greek astronomers to predict eclipses and planetary cycles.',
      { kicker: 'World Treasures · Ancient Science', foot: 'Replica Study · Patinated bronze gears', dark: true, vitrine: true, vitrineHeight: 0.85 }
    );
    const gears = new THREE.Group();
    gears.position.set(0, 1.48, 0.02);
    const bronze = new THREE.MeshStandardMaterial({ color: 0x9b7a46, roughness: 0.36, metalness: 0.82, envMapIntensity: 1.2 });
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 28), bronze);
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 20), brassMat);
    g2.position.set(0.12, 0.08, 0.04);
    const g3 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 16), bronze);
    g3.position.set(-0.1, -0.06, 0.06);
    gears.add(g1, g2, g3);
    ped.add(gears);
    animatedArtifacts.push({ obj: g1, type: 'spinZ', speed: 0.25 });
    animatedArtifacts.push({ obj: g2, type: 'spinZ', speed: -0.45 });
    animatedArtifacts.push({ obj: g3, type: 'spinZ', speed: 0.62 });
  }

  // 7. CLASSICAL CARRARA MARBLE BUST
  {
    const ped = createPedestal(
      20.8, 5.8, 0.95, 1.05, 0.95,
      'Classical Marble Bust', 'Greco-Roman Study',
      'Sculpted portrait bust in luminous Carrara-style marble honoring classical antiquity across the Mediterranean world.',
      { kicker: 'World Treasures · Sculpture', foot: 'Replica Study · Carved white marble', marble: true }
    );
    const bust = new THREE.Group();
    bust.position.y = 1.06;
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 20), whiteCarraraMat);
    socle.position.y = 0.06;
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), whiteCarraraMat);
    shoulders.scale.set(1.15, 0.65, 0.62);
    shoulders.position.y = 0.24;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.16, 16), whiteCarraraMat);
    neck.position.y = 0.42;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 20), whiteCarraraMat);
    head.scale.set(0.86, 1.12, 0.96);
    head.position.set(0, 0.6, 0.02);
    const curls = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.045, 10, 18), whiteCarraraMat);
    curls.rotation.x = Math.PI / 2 - 0.3;
    curls.position.set(0, 0.68, -0.02);
    bust.add(socle, shoulders, neck, head, curls);
    ped.add(bust);
  }

  createBench(20.8, -3.6, 0);
  createBench(20.8, 3.6, 0);

  // ======================== MEMORY WING — 2021–2022 ========================
  {
    const ped = createPedestal(
      40.6, 0, 1.9, 0.96, 1.9,
      'Celestial Memory Globe', 'Centerpiece · Memory Wing',
      'A translucent glass globe framed by rotating brass meridian rings, linking every outing and evening across the 2021–2022 wing.',
      { kicker: 'Signature Sculpture · Memory Wing', foot: 'Illuminated glass & spun brass', doublePlaque: true }
    );
    const gl = new THREE.Group();
    gl.position.y = 1.96;
    gl.add(new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 28, 28),
      new THREE.MeshStandardMaterial({ color: 0x326278, emissive: 0x163242, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.45, envMapIntensity: 1.25 })
    ));
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.026, 14, 48), brassMat);
    const r2 = r1.clone(); r2.rotation.x = Math.PI / 2;
    const r3 = r1.clone(); r3.rotation.y = Math.PI / 2;
    gl.add(r1, r2, r3);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.56, 14), darkSlateMat);
    stand.position.y = 1.26;
    ped.add(stand, gl);
    animatedArtifacts.push({ obj: gl, type: 'spinY', speed: 0.28 });
    createStanchionRing(40.6, 0, 1.65, 4);
  }

  // Vintage DSLR Camera Relic
  {
    const ped = createPedestal(
      35.8, -4.0, 0.95, 1.05, 0.95,
      'Camera Relic', 'Artifact · Photography',
      'A tribute to the cameras and phones that turned ordinary afternoons into lasting museum pieces—paired with "Through the Viewfinder".',
      { vitrine: true, vitrineHeight: 0.78 }
    );
    const cam = new THREE.Group();
    cam.position.set(0, 1.28, 0);
    cam.add(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.2), darkSlateMat));
    const hump = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.16), darkSlateMat);
    hump.position.set(0, 0.17, 0.01);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.26, metalness: 0.65 }));
    lens.rotation.x = Math.PI / 2; lens.position.set(0, -0.01, 0.16);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 10, 24), brassMat);
    ring.position.set(0, -0.01, 0.22);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.095, 22), new THREE.MeshStandardMaterial({ color: 0x2a698a, roughness: 0.05, metalness: 0.95, envMapIntensity: 1.6 }));
    glass.position.set(0, -0.01, 0.275);
    cam.add(hump, lens, ring, glass);
    ped.add(cam);
    animatedArtifacts.push({ obj: cam, type: 'oscillateY', speed: 0.5, baseRot: -0.35 });
  }

  // Night Beacon Lantern
  {
    const ped = createPedestal(
      45.1, 3.1, 0.92, 1.05, 0.92,
      'Night Beacon', 'Artifact · After Dark',
      'A geometric brass lantern casting a soft warm glow in honor of late-evening field lights and night hangouts.'
    );
    const lan = new THREE.Group();
    lan.position.y = 1.38;
    const coreMat = new THREE.MeshStandardMaterial({ color: 0xfff0c4, emissive: 0xffba52, emissiveIntensity: 1.25, roughness: 0.3 });
    lan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 6), coreMat));
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 6), brassMat);
    topCap.position.y = 0.29;
    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 6), brassMat);
    botCap.position.y = -0.25;
    lan.add(topCap, botCap);
    ped.add(lan);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), spotWashMat);
    halo.rotation.x = -Math.PI / 2; halo.position.y = 0.012;
    ped.add(halo);
    animatedArtifacts.push({ obj: coreMat, type: 'emissivePulse', base: 1.25 });
  }

  // Evening Vinyl
  {
    const ped = createPedestal(
      45.1, -4.0, 0.92, 1.05, 0.92,
      'Evening Vinyl', 'Artifact · Soundtrack',
      'A matte vinyl pressing mounted on walnut and brass—a nod to the music and conversations that filled long evenings.'
    );
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.018, 36), new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.2, metalness: 0.45 }));
    disc.rotation.x = Math.PI / 2 - 0.18; disc.position.y = 1.4;
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xa84d3b, roughness: 0.6 }));
    label.rotation.x = Math.PI / 2 - 0.18; label.position.y = 1.4;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.16), walnutMat);
    stand.position.set(0, 1.09, 0.04);
    ped.add(stand, disc, label);
    animatedArtifacts.push({ obj: disc, type: 'spinZ', speed: 0.4 });
  }

  // Savin Arch Trophy
  {
    const ped = createPedestal(
      35.8, 3.1, 0.92, 1.05, 0.92,
      'The Archway', 'Artifact · 2022 Outing',
      'A miniature sculptural arch inspired by the April 2022 trip to Savin Kingdom.',
      { vitrine: true, vitrineHeight: 0.78 }
    );
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 12, 32, Math.PI), brassMat);
    arch.position.y = 1.08;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.28), darkSlateMat);
    slab.position.y = 1.08;
    ped.add(slab, arch);
  }

  createBench(40.6, -4.05, 0);
  createBench(40.6, 4.05, 0);

  // ======================== ALL 19 FRAMED WALL CANVASES (15 PHOTOS + 4 MASTERPIECES) ========================
  const loader = new THREE.TextureLoader();

  PHOTOS.forEach((photo, index) => {
    const { w, h } = getCanvasDimensions(photo);
    const isOrnate = photo.frameStyle === 'ornate';
    const framePad = isOrnate ? 0.06 : 0.11;
    const moldThick = isOrnate ? 0.12 : 0.068;
    const frameDepth = isOrnate ? 0.11 : 0.08;

    const frameGroup = new THREE.Group();
    frameGroup.position.set(photo.wall.x, photo.wall.y, photo.wall.z);
    frameGroup.rotation.y = photo.wall.rotY;

    const outerW = w + framePad * 2 + moldThick * 2;
    const outerH = h + framePad * 2 + moldThick * 2;
    const frameMat = isOrnate ? goldMat : (photo.frameStyle === 'brass' ? brassMat : walnutMat);

    const backing = new THREE.Mesh(new THREE.BoxGeometry(outerW, outerH, frameDepth), frameMat);
    backing.castShadow = true;
    backing.receiveShadow = true;
    frameGroup.add(backing);

    if (isOrnate) {
      // Double-bevel stepped Louvre museum gold frame inner trim
      const innerRim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, frameDepth + 0.025), brassMat);
      frameGroup.add(innerRim);
    }

    const matPlane = new THREE.Mesh(new THREE.PlaneGeometry(w + framePad * 2, h + framePad * 2), matBoardMat);
    matPlane.position.z = frameDepth / 2 + 0.004;
    frameGroup.add(matPlane);

    const photoMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xfff5e4, emissiveIntensity: 0.14, roughness: 0.68, metalness: 0.02
    });
    photoMaterials.push(photoMat);
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
    artMesh.position.z = frameDepth / 2 + 0.015;
    frameGroup.add(artMesh);

    loader.load(photo.file, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      photoMat.map = tex;
      photoMat.emissiveMap = tex;
      photoMat.needsUpdate = true;
    });

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.74, 0.22),
      new THREE.MeshBasicMaterial({ map: createPlaqueTexture(photo.title, photo.date) })
    );
    plaque.position.set(0, -(outerH / 2 + 0.24), 0.01);
    frameGroup.add(plaque);

    const picLight = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * 0.78, 1.08), 0.048, 0.095), brassMat);
    picLight.position.set(0, outerH / 2 + 0.15, 0.17);
    frameGroup.add(picLight);

    const wash = new THREE.Mesh(new THREE.PlaneGeometry(outerW + 2.0, outerH + 1.9), spotWashMat);
    wash.position.set(0, 0.18, -0.07);
    frameGroup.add(wash);

    scene.add(frameGroup);

    const hit = new THREE.Mesh(new THREE.PlaneGeometry(outerW + 0.14, outerH + 0.34), hitMat);
    hit.position.set(0, -0.05, frameDepth / 2 + 0.04);
    hit.userData.interact = { type: 'photo', photoIndex: index, photo };
    frameGroup.add(hit);
    interactables.push(hit);
  });

  return { interactables, animatedArtifacts, wallSpotlights, photoMaterials, spotWashMat };
}
