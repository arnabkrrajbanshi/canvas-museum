import * as THREE from 'three';
import { ROOMS, resolveMovement, clampCameraToRooms } from './museumLayout.js';

export function createPlayerController({
  camera,
  domElement,
  playerAvatar,
  interactables,
  onInteract,
  onHoverChange,
  onPovChange,
  onStep
}) {
  // Player state (starts in Main Hall facing the Hero Dedication Wall & Monument)
  const state = {
    x: ROOMS.main.spawn.x,
    z: ROOMS.main.spawn.z,
    yaw: ROOMS.main.spawn.yaw,
    pitch: -0.04,
    pov: 'third', // 'first' | 'third' — default 3rd person so visitors immediately see themselves!
    povBlend: 1, // 0 = 1st person, 1 = 3rd person
    enabled: false,
    paused: false,
    stepTimer: 0
  };

  const keys = new Set();
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();

  // Drag look state (works everywhere without requiring Pointer Lock!)
  let dragging = false;
  let pointerDownPos = { x: 0, y: 0 };
  let lastPointer = { x: 0, y: 0 };
  let dragDistance = 0;

  // Touch joystick state
  let joystickVec = { x: 0, y: 0 };

  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const desiredCamPos = new THREE.Vector3();
  let currentHover = null;

  // Initialize avatar position
  playerAvatar.root.position.set(state.x, 0, state.z);
  playerAvatar.root.rotation.y = state.yaw;

  function setPov(mode) {
    state.pov = mode === 'first' ? 'first' : 'third';
    onPovChange?.(state.pov);
  }

  function togglePov() {
    setPov(state.pov === 'first' ? 'third' : 'first');
  }

  function teleportToRoom(roomId) {
    const r = ROOMS[roomId];
    if (!r) return;
    state.x = r.spawn.x;
    state.z = r.spawn.z;
    state.yaw = r.spawn.yaw;
    state.pitch = roomId === 'control' ? -0.02 : -0.04;
    playerAvatar.root.position.set(state.x, 0, state.z);
    playerAvatar.root.rotation.y = state.yaw;
  }

  function requestPointerLock() {
    if (document.pointerLockElement === domElement) {
      document.exitPointerLock?.();
    } else {
      domElement.requestPointerLock?.();
    }
  }

  // ======================== INPUT LISTENERS ========================
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    keys.add(code);

    if (!state.enabled) return;

    if (code === 'KeyV' && !e.repeat) {
      togglePov();
    } else if (code === 'KeyL' && !e.repeat && !state.paused) {
      requestPointerLock();
    } else if (code === 'KeyE' && !e.repeat && !state.paused && currentHover) {
      onInteract?.(currentHover);
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  domElement.addEventListener('pointerdown', (e) => {
    if (!state.enabled || state.paused) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    pointerDownPos = { x: e.clientX, y: e.clientY };
    lastPointer = { x: e.clientX, y: e.clientY };
    dragDistance = 0;
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.enabled || state.paused) return;

    if (document.pointerLockElement === domElement) {
      state.yaw -= e.movementX * 0.0026;
      state.pitch = THREE.MathUtils.clamp(state.pitch - e.movementY * 0.0022, -0.68, 0.72);
      return;
    }

    if (dragging) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      dragDistance += Math.hypot(dx, dy);
      lastPointer = { x: e.clientX, y: e.clientY };
      state.yaw -= dx * 0.0046;
      state.pitch = THREE.MathUtils.clamp(state.pitch - dy * 0.0036, -0.65, 0.68);
    }

    // Track pointer for subtle hover raycast
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });

  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (!state.enabled || state.paused) return;
    // Treat short click/tap as exhibit interaction raycast
    if (dragDistance < 8 && Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) < 10) {
      const hit = raycastInteract(e.clientX, e.clientY);
      if (hit) onInteract?.(hit);
    }
  });

  function raycastInteract(clientX, clientY) {
    if (document.pointerLockElement === domElement) {
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    } else {
      const rect = domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
    }
    const hits = raycaster.intersectObjects(interactables, false);
    if (hits.length > 0 && hits[0].distance < 11.5) {
      return hits[0].object.userData.interact;
    }
    return null;
  }

  function findProximityInteract() {
    // Check center-screen raycast first when close
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(interactables, false);
    if (hits.length > 0 && hits[0].distance < (state.pov === 'first' ? 4.8 : 7.0)) {
      return hits[0].object.userData.interact;
    }
    // Otherwise check nearest interactable within 2.5m
    let best = null;
    let bestDist = 2.6;
    const wp = new THREE.Vector3();
    for (const obj of interactables) {
      obj.getWorldPosition(wp);
      const d = Math.hypot(wp.x - state.x, wp.z - state.z);
      if (d < bestDist) {
        bestDist = d;
        best = obj.userData.interact;
      }
    }
    return best;
  }

  function setJoystickVector(x, y) {
    joystickVec.x = x;
    joystickVec.y = y;
  }

  function update(dt, elapsed) {
    // Smooth frame-rate-independent POV blend
    const targetBlend = state.pov === 'third' ? 1 : 0;
    state.povBlend = THREE.MathUtils.lerp(state.povBlend, targetBlend, 1 - Math.exp(-9.0 * dt));

    let moveSpeed = 0;

    if (state.enabled && !state.paused) {
      let inputFwd = 0;
      let inputRight = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputFwd += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputFwd -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;

      inputFwd += -joystickVec.y;
      inputRight += joystickVec.x;

      const mag = Math.hypot(inputFwd, inputRight);
      if (mag > 0.05) {
        inputFwd /= Math.max(mag, 1);
        inputRight /= Math.max(mag, 1);

        const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.55 : 1.0;
        const speed = 4.15 * sprint;

        forwardVec.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
        rightVec.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw));

        const dx = (forwardVec.x * inputFwd + rightVec.x * inputRight) * speed * dt;
        const dz = (forwardVec.z * inputFwd + rightVec.z * inputRight) * speed * dt;

        const next = resolveMovement(state.x, state.z, state.x + dx, state.z + dz, 0.36);
        const moved = Math.hypot(next.x - state.x, next.z - state.z);
        state.x = next.x;
        state.z = next.z;
        moveSpeed = moved / Math.max(dt, 0.0001);

        // Rotate avatar to follow facing direction
        playerAvatar.root.rotation.y = state.yaw;

        // Subtle footstep audio cadence
        if (moveSpeed > 0.5) {
          state.stepTimer -= dt * sprint;
          if (state.stepTimer <= 0) {
            state.stepTimer = 0.44;
            onStep?.();
          }
        }
      }
    } else if (!state.enabled) {
      // Gentle scenic showcase camera sway behind arrival card
      state.yaw = Math.sin(elapsed * 0.14) * 0.28;
    }

    // Update avatar position and walk cycle
    playerAvatar.root.position.set(state.x, 0, state.z);
    playerAvatar.root.rotation.y = state.yaw;
    playerAvatar.animate(dt, moveSpeed, elapsed);

    // Hide avatar body when fully zoomed into 1st-person eye to prevent clipping
    playerAvatar.setBodyVisible(state.povBlend > 0.16);

    // Compute camera position for BOTH 1st-person and 3rd-person, then blend
    const bobY = moveSpeed > 0.4 ? Math.sin(elapsed * 10.5) * 0.032 : 0;
    const fpX = state.x;
    const fpY = 1.62 + bobY;
    const fpZ = state.z;

    const tpDist = 3.55;
    const rawTpX = state.x + Math.sin(state.yaw) * tpDist * Math.cos(state.pitch * 0.55);
    const rawTpZ = state.z + Math.cos(state.yaw) * tpDist * Math.cos(state.pitch * 0.55);
    const clampedTp = clampCameraToRooms(rawTpX, rawTpZ, state.x, state.z);
    const tpY = THREE.MathUtils.clamp(2.05 - Math.sin(state.pitch) * 1.4, 1.15, 3.15);

    desiredCamPos.set(
      THREE.MathUtils.lerp(fpX, clampedTp.x, state.povBlend),
      THREE.MathUtils.lerp(fpY, tpY, state.povBlend),
      THREE.MathUtils.lerp(fpZ, clampedTp.z, state.povBlend)
    );
    camera.position.copy(desiredCamPos);

    // Look target
    const lookAhead = THREE.MathUtils.lerp(10.0, 4.5, state.povBlend);
    const lookHeight = THREE.MathUtils.lerp(
      1.62 + Math.sin(state.pitch) * 10.0,
      1.55 + Math.sin(state.pitch) * 1.8,
      state.povBlend
    );
    camTarget.set(
      state.x - Math.sin(state.yaw) * lookAhead,
      lookHeight,
      state.z - Math.cos(state.yaw) * lookAhead
    );
    camera.lookAt(camTarget);

    // Proximity prompt detection
    if (state.enabled && !state.paused) {
      const nextHover = findProximityInteract();
      if (nextHover !== currentHover) {
        currentHover = nextHover;
        onHoverChange?.(currentHover);
      }
    } else if (currentHover !== null) {
      currentHover = null;
      onHoverChange?.(null);
    }
  }

  return {
    state,
    setPov,
    togglePov,
    teleportToRoom,
    requestPointerLock,
    setJoystickVector,
    update
  };
}
