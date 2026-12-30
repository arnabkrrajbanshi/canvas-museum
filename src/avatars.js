import * as THREE from 'three';
import { createContactShadowTexture } from './textures.js';

const sharedShadowTex = createContactShadowTexture();

// Builds an organic, proportionally sculpted museum visitor (~1.72m tall)
// using smooth capsules, spheres, tailored coats/blazers, expressive faces, and accessories.
export function createVisitorAvatar(options = {}) {
  const {
    jacketColor = '#263e5c',
    pantsColor = '#282c34',
    skinColor = '#c9936c',
    hairColor = '#1e1915',
    shoeColor = '#ece7dd',
    hairStyle = 'short', // 'short' | 'bun' | 'wave' | 'cap'
    outfit = 'blazer',   // 'blazer' | 'coat' | 'casual'
    hasBag = false,
    hasScarf = false,
    hasCamera = false,
    isGuard = false,
    isSeated = false,
    isPlayer = false
  } = options;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const jacketMat = new THREE.MeshStandardMaterial({ color: isGuard ? '#1c2430' : jacketColor, roughness: 0.72, envMapIntensity: 0.4 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: isGuard ? '#e9eef2' : '#f0ece4', roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: isGuard ? '#161b22' : pantsColor, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.56, envMapIntensity: 0.32 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.76, envMapIntensity: 0.3 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: isGuard ? '#181a1d' : shoeColor, roughness: 0.45 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#3b2b1e', roughness: 0.52 });

  // Soft contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: sharedShadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);

  // Legs (smooth rounded capsules!)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.095, isSeated ? 0.52 : 0.84, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.095, isSeated ? 0.52 : 0.84, 0);

  const thighGeo = new THREE.CapsuleGeometry(0.072, 0.28, 6, 12);
  const shinGeo = new THREE.CapsuleGeometry(0.058, 0.28, 6, 12);
  const shoeGeo = new THREE.BoxGeometry(0.11, 0.075, 0.22);

  function buildLeg(pivot) {
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.19;
    const knee = new THREE.Group();
    knee.position.y = -0.38;
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.position.y = -0.18;
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.38, -0.05);
    knee.add(shin, shoe);
    pivot.add(thigh, knee);
    if (isSeated) {
      pivot.rotation.x = Math.PI / 2 - 0.1;
      knee.rotation.x = -(Math.PI / 2 - 0.1);
    }
    return knee;
  }
  const lKnee = buildLeg(leftLegPivot);
  const rKnee = buildLeg(rightLegPivot);
  body.add(leftLegPivot, rightLegPivot);

  const torsoBaseY = isSeated ? 0.54 : 0.86;

  // Sculpted torso (slightly tapered organic silhouette!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.28, 8, 16), jacketMat);
  torso.scale.set(1.16, 1.0, 0.74);
  torso.position.y = torsoBaseY + 0.28;
  torso.castShadow = true;
  body.add(torso);

  // Tailored recessed shirt collar / placket (curved flush against chest)
  const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.036, 0.22, 10), shirtMat);
  shirt.scale.set(1.0, 1.0, 0.42);
  shirt.position.set(0, torsoBaseY + 0.41, -0.106);
  body.add(shirt);

  // Coat / Trench skirt flare
  if (outfit === 'coat') {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.245, 0.36, 16), jacketMat);
    skirt.scale.set(1.06, 1.0, 0.74);
    skirt.position.y = torsoBaseY - 0.04;
    body.add(skirt);
  }

  // Guard lapel badge
  if (isGuard) {
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.024, 10), new THREE.MeshBasicMaterial({ color: 0xe6bf65 }));
    badge.position.set(0.105, torsoBaseY + 0.39, -0.122);
    badge.rotation.y = Math.PI;
    body.add(badge);
  }

  // Optional scarf
  if (hasScarf) {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.102, 0.03, 8, 18),
      new THREE.MeshStandardMaterial({ color: '#ddd1bc', roughness: 0.9 })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = torsoBaseY + 0.52;
    body.add(scarf);
  }

  // Optional tourist camera hanging on chest strap
  if (hasCamera) {
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.062), new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.3, metalness: 0.5 }));
    camBody.position.set(0, torsoBaseY + 0.26, -0.135);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0x22262d, roughness: 0.2, metalness: 0.7 }));
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, torsoBaseY + 0.26, -0.175);
    body.add(camBody, camLens);
  }

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 14), skinMat);
  neck.position.y = torsoBaseY + 0.55;
  body.add(neck);

  // Sculpted organic arms with rounded shoulder caps snug to torso
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.202, torsoBaseY + 0.45, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.202, torsoBaseY + 0.45, 0);
  const shoulderGeo = new THREE.SphereGeometry(0.066, 12, 10);
  const armGeo = new THREE.CapsuleGeometry(0.052, 0.36, 6, 12);
  const handGeo = new THREE.SphereGeometry(0.046, 12, 10);

  const lShoulder = new THREE.Mesh(shoulderGeo, jacketMat);
  const lArm = new THREE.Mesh(armGeo, jacketMat);
  lArm.position.y = -0.21;
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.44;
  leftArmPivot.add(lShoulder, lArm, lHand);

  const rShoulder = new THREE.Mesh(shoulderGeo, jacketMat);
  const rArm = new THREE.Mesh(armGeo, jacketMat);
  rArm.position.y = -0.21;
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.44;
  rightArmPivot.add(rShoulder, rArm, rHand);
  body.add(leftArmPivot, rightArmPivot);

  // Sculpted organic Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, torsoBaseY + 0.62, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 22, 18), skinMat);
  head.scale.set(0.92, 1.06, 0.96);
  head.position.y = 0.12;
  head.castShadow = true;
  headPivot.add(head);

  // Subtle sculpted nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), skinMat);
  nose.scale.set(0.9, 1.1, 1.4);
  nose.position.set(0, 0.115, -0.12);
  headPivot.add(nose);

  // Expressive eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161412 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), eyeMat);
    eye.position.set(s * 0.042, 0.138, -0.108);
    headPivot.add(eye);
  }

  // Sculpted Hair styles
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCrown.scale.set(0.94, 1.05, 1.0);
  hairCrown.position.set(0, 0.135, 0.012);
  headPivot.add(hairCrown);
  if (hairStyle === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), hairMat);
    bun.position.set(0, 0.19, 0.12);
    headPivot.add(bun);
  } else if (hairStyle === 'wave') {
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.14, 6, 12), hairMat);
    back.position.set(0, 0.06, 0.06);
    headPivot.add(back);
  } else if (hairStyle === 'cap' || isGuard) {
    const capMat = new THREE.MeshStandardMaterial({ color: isGuard ? '#141a22' : (isPlayer ? '#b8924d' : '#2a2e33'), roughness: 0.65 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.136, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat);
    dome.position.y = 0.15;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 14, 1, false, Math.PI * 0.65, Math.PI * 0.7), capMat);
    brim.position.set(0, 0.15, -0.05);
    headPivot.add(dome, brim);
  }
  body.add(headPivot);

  // Optional slim rounded leather daypack tucked flush against back
  if (hasBag) {
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.16, 6, 12), leatherMat);
    bag.scale.set(1.05, 1.0, 0.52);
    bag.position.set(0, torsoBaseY + 0.27, 0.128);
    body.add(bag);
  }

  // Subtle brass visitor ring for main character (clear in 3P & on CCTV!)
  if (isPlayer) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.47, 32),
      new THREE.MeshBasicMaterial({ color: 0xd4b06b, transparent: true, opacity: 0.68, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    root.add(ring);
  }

  // Optional phone mesh for selfie / photo-taking AI visitors!
  const phoneMat = new THREE.MeshStandardMaterial({ color: 0x16181c, emissive: 0x8cc9ff, emissiveIntensity: 0.0, roughness: 0.2 });
  const phoneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.012), phoneMat);
  phoneMesh.position.set(0, -0.45, -0.06);
  phoneMesh.visible = false;
  rHand.add(phoneMesh);

  let phase = Math.random() * Math.PI * 2;
  function animate(dt, speed, time, pose = 'idle') {
    if (isSeated) {
      // Natural seated breathing & gentle head glance
      body.position.y = Math.sin(time * 1.8 + phase) * 0.008;
      headPivot.rotation.y = Math.sin(time * 0.55 + phase) * 0.24;
      leftArmPivot.rotation.x = -0.35;
      rightArmPivot.rotation.x = -0.35;
      return;
    }

    if (speed > 0.08) {
      phase += dt * Math.min(speed * 3.5, 11.5);
      const swing = Math.sin(phase) * Math.min(speed * 0.25, 0.5);
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      lKnee.rotation.x = Math.max(0, -swing * 0.45);
      rKnee.rotation.x = Math.max(0, swing * 0.45);
      leftArmPivot.rotation.x = -swing * 0.68;
      rightArmPivot.rotation.x = swing * 0.68;
      body.position.y = Math.abs(Math.sin(phase)) * 0.028;
      phoneMesh.visible = false;
      headPivot.rotation.x = 0;
    } else {
      const damp = Math.exp(-10 * dt);
      leftLegPivot.rotation.x *= damp;
      rightLegPivot.rotation.x *= damp;
      lKnee.rotation.x *= damp;
      rKnee.rotation.x *= damp;
      leftArmPivot.rotation.x *= damp;
      if (pose === 'photo') {
        // Raising phone to photograph an artifact or canvas!
        rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, -1.25, 1 - Math.exp(-8 * dt));
        phoneMesh.visible = true;
        phoneMat.emissiveIntensity = Math.sin(time * 1.5 + phase) > 0.94 ? 3.5 : 0.6;
      } else {
        rightArmPivot.rotation.x *= damp;
        phoneMesh.visible = false;
      }
      body.position.y = Math.sin(time * 2.0 + phase) * 0.008;
    }
  }

  function setJacketColor(hex) { jacketMat.color.set(hex); }
  function setBodyVisible(v) { body.visible = v; }

  return { root, body, headPivot, animate, setJacketColor, setBodyVisible };
}
