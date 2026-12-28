import * as THREE from 'three';
import { createContactShadowTexture } from './textures.js';

const sharedShadowTex = createContactShadowTexture();

// Builds an articulated stylized museum visitor character (~1.72m tall)
// Used for both the main player (visible in 3rd-person and on CCTV!) and all 8 AI visitors.
export function createVisitorAvatar(options = {}) {
  const {
    jacketColor = '#2f4b6e',
    pantsColor = '#2e3138',
    skinColor = '#c9936c',
    hairColor = '#1e1915',
    shoeColor = '#f0ece4',
    hasBag = true,
    hasCap = false,
    hasScarf = false,
    isPlayer = false
  } = options;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const jacketMat = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.55 });
  const strapMat = new THREE.MeshStandardMaterial({ color: '#3b2e22', roughness: 0.7 });

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: sharedShadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);

  // Legs (pivoted at hips y = 0.82)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.1, 0.82, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.1, 0.82, 0);

  const legGeo = new THREE.BoxGeometry(0.14, 0.72, 0.16);
  const shoeGeo = new THREE.BoxGeometry(0.15, 0.1, 0.25);

  const lLeg = new THREE.Mesh(legGeo, pantsMat);
  lLeg.position.y = -0.36;
  lLeg.castShadow = true;
  const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
  lShoe.position.set(0, -0.76, -0.04); // facing -Z
  leftLegPivot.add(lLeg, lShoe);

  const rLeg = new THREE.Mesh(legGeo, pantsMat);
  rLeg.position.y = -0.36;
  rLeg.castShadow = true;
  const rShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rShoe.position.set(0, -0.76, -0.04);
  rightLegPivot.add(rLeg, rShoe);

  body.add(leftLegPivot, rightLegPivot);

  // Torso (jacket / shirt)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.22), jacketMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  body.add(torso);

  // Collar / neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.068, 0.08, 12), skinMat);
  neck.position.y = 1.42;
  body.add(neck);

  // Optional Scarf
  if (hasScarf) {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.036, 8, 18),
      new THREE.MeshStandardMaterial({ color: '#d7cab4', roughness: 0.9 })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.38;
    body.add(scarf);
  }

  // Arms (pivoted at shoulders)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 1.34, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.25, 1.34, 0);

  const armGeo = new THREE.BoxGeometry(0.11, 0.5, 0.12);
  const handGeo = new THREE.SphereGeometry(0.055, 10, 10);

  const lArm = new THREE.Mesh(armGeo, jacketMat);
  lArm.position.y = -0.25;
  lArm.castShadow = true;
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.52;
  leftArmPivot.add(lArm, lHand);

  const rArm = new THREE.Mesh(armGeo, jacketMat);
  rArm.position.y = -0.25;
  rArm.castShadow = true;
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.52;
  rightArmPivot.add(rArm, rHand);

  body.add(leftArmPivot, rightArmPivot);

  // Head group (pivoted for natural exhibit admiration!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.46, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.25, 0.24), skinMat);
  head.position.y = 0.13;
  head.castShadow = true;
  headPivot.add(head);

  // Hair cap
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.1, 0.255), hairMat);
  hairTop.position.y = 0.23;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.16, 0.08), hairMat);
  hairBack.position.set(0, 0.16, 0.09);
  headPivot.add(hairTop, hairBack);

  // Eyes facing -Z (forward direction)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161412 });
  const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.025, 0.01), eyeMat);
  lEye.position.set(-0.052, 0.145, -0.123);
  const rEye = lEye.clone();
  rEye.position.x = 0.052;
  headPivot.add(lEye, rEye);

  // Optional Cap
  if (hasCap) {
    const capMat = new THREE.MeshStandardMaterial({ color: isPlayer ? '#c9a35f' : '#2a2e33', roughness: 0.7 });
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.265, 0.075, 0.265), capMat);
    crown.position.y = 0.26;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.15), capMat);
    brim.position.set(0, 0.23, -0.18);
    headPivot.add(crown, brim);
  }

  body.add(headPivot);

  // Optional small backpack / crossbody tote
  if (hasBag) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.12), strapMat);
    pack.position.set(0, 1.12, 0.16); // worn on back (+Z)
    pack.castShadow = true;
    body.add(pack);
  }

  // Subtle brass visitor badge indicator for player (visible from behind/CCTV)
  if (isPlayer) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.48, 28),
      new THREE.MeshBasicMaterial({ color: 0xc9a35f, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    root.add(ring);
  }

  // Update walk cycle animation smoothly
  let phase = Math.random() * Math.PI * 2;
  function animate(dt, speed, time) {
    if (speed > 0.08) {
      phase += dt * Math.min(speed * 3.8, 12);
      const swing = Math.sin(phase) * Math.min(speed * 0.28, 0.55);
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      leftArmPivot.rotation.x = -swing * 0.72;
      rightArmPivot.rotation.x = swing * 0.72;
      body.position.y = Math.abs(Math.sin(phase)) * 0.032;
      headPivot.rotation.x = 0;
    } else {
      // Frame-rate-independent exponential settle + breathing
      const damp = Math.exp(-10 * dt);
      leftLegPivot.rotation.x *= damp;
      rightLegPivot.rotation.x *= damp;
      leftArmPivot.rotation.x *= damp;
      rightArmPivot.rotation.x *= damp;
      body.position.y = Math.sin(time * 2.1 + phase) * 0.008;
    }
  }

  function setJacketColor(hex) {
    jacketMat.color.set(hex);
  }

  function setBodyVisible(visible) {
    body.visible = visible;
  }

  return {
    root,
    body,
    headPivot,
    animate,
    setJacketColor,
    setBodyVisible
  };
}
