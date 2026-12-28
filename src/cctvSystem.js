import * as THREE from 'three';
import { ROOMS } from './museumLayout.js';

const FEED_W = 256;
const FEED_H = 160;

const CCTV_SHADER_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CCTV_SHADER_FRAG = `
  uniform sampler2D tFeed;
  uniform float uTime;
  uniform int uMode; // 0 = standard security, 1 = B&W mono, 2 = night vision
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;
    vec3 col = texture2D(tFeed, uv).rgb;

    float luma = dot(col, vec3(0.299, 0.587, 0.114));

    if (uMode == 0) {
      // Crisp slightly desaturated surveillance color
      col = mix(vec3(luma), col, 0.72) * vec3(0.95, 1.01, 1.03);
      col = pow(max(col, vec3(0.0)), vec3(0.92)) * 1.08;
    } else if (uMode == 1) {
      // Classic monochrome CCTV
      col = vec3(luma * 1.12);
      col = pow(max(col, vec3(0.0)), vec3(1.05));
    } else {
      // Night vision phosphor green
      float nv = pow(max(luma, 0.0), 0.78) * 1.35;
      col = vec3(nv * 0.24, nv * 1.05, nv * 0.36);
    }

    // Subtle CRT horizontal scanlines
    float scan = sin(uv.y * 240.0) * 0.045;
    col -= scan;

    // Gentle moving noise grain
    float n = (hash(uv * 220.0 + fract(uTime * 1.7)) - 0.5) * 0.055;
    col += n;

    // Soft vignette
    vec2 v = uv - 0.5;
    float vig = 1.0 - dot(v, v) * 0.78;
    col *= clamp(vig, 0.55, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const CCTV_CAMERA_DEFS = [
  {
    id: 'CAM-01',
    room: 'Main Hall',
    label: 'Main Hall Entrance',
    pos: [-9.1, 4.45, 6.8],
    target: [1.0, 1.6, -2.4], // frames spawn, Friendship Monument & Hero Wall
    fov: 62
  },
  {
    id: 'CAM-02',
    room: 'Main Hall',
    label: 'Main Hall Center',
    pos: [9.1, 4.45, -6.8],
    target: [-2.8, 1.6, 1.2], // frames Monument, West photo wall, Hourglass & crowd
    fov: 62
  },
  {
    id: 'CAM-03',
    room: 'Archway',
    label: 'Gallery Archway',
    pos: [5.4, 4.35, -5.8],
    target: [12.8, 1.65, 0.2], // frames wide archway & Memory Wing traffic
    fov: 64
  },
  {
    id: 'CAM-04',
    room: 'Memory Wing',
    label: 'Memory Wing North',
    pos: [12.0, 4.45, -6.8],
    target: [21.5, 1.5, 0.8], // frames Camera Relic, Globe & Memory Wing walls
    fov: 64
  },
  {
    id: 'CAM-05',
    room: 'Memory Wing',
    label: 'Memory Wing Night Wall',
    pos: [27.9, 4.45, 6.8],
    target: [19.2, 1.55, -1.6], // frames Night Beacon, floodlights photo & Globe
    fov: 64
  },
  {
    id: 'CAM-06',
    room: 'Control Room',
    label: 'Control Room Interior',
    pos: [16.5, 3.25, 15.9],
    target: [9.4, 1.15, 11.4], // frames operator console, chair & glass windows
    fov: 68
  }
];

function createMonitorHeaderTexture(camDef) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 56;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0e1419';
  ctx.fillRect(0, 0, 512, 56);
  ctx.fillStyle = '#e8eef2';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(camDef.id, 18, 29);
  ctx.fillStyle = '#6ec6b8';
  ctx.font = '500 18px "Inter", sans-serif';
  ctx.fillText(camDef.label.toUpperCase(), 138, 29);
  ctx.fillStyle = '#ef5350';
  ctx.beginPath();
  ctx.arc(442, 28, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4dde4';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('REC', 456, 29);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCCTVSystem(scene, renderer, interactables, radarAnchor) {
  const feeds = [];
  const monitorMeshes = [];
  const ledMaterials = [];
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.4, metalness: 0.65 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.25, metalness: 0.7 });

  let mode = 0; // 0=standard, 1=mono, 2=night
  let rrIndex = 0;
  let deckOpen = false;
  let selectedDeckCam = 'grid'; // 'grid' or 0..5

  // Shared readback buffer & offscreen 2D canvas per camera (for the fullscreen CCTV Deck)
  const pixelBuf = new Uint8Array(FEED_W * FEED_H * 4);

  // Build physical ceiling cameras, render targets, and wall monitors
  const cols = 3;
  const monW = 3.55;
  const monH = 1.62;
  const gapX = 0.28;
  const gapY = 0.34;
  const wallCenterX = 10.4;
  const wallZ = 16.58;
  const startY = 2.66;

  const camWallGroup = new THREE.Group();
  scene.add(camWallGroup);

  CCTV_CAMERA_DEFS.forEach((def, idx) => {
    // 1. Offscreen render target
    const rt = new THREE.WebGLRenderTarget(FEED_W, FEED_H, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true
    });

    // 2. Virtual security camera
    const cam = new THREE.PerspectiveCamera(def.fov, FEED_W / FEED_H, 0.25, 48);
    cam.position.set(def.pos[0], def.pos[1], def.pos[2]);
    cam.rotation.order = 'YXZ';
    cam.lookAt(def.target[0], def.target[1], def.target[2]);
    def.baseYaw = cam.rotation.y;
    def.basePitch = cam.rotation.x;

    // 3. Physical ceiling dome camera mesh visible inside the museum rooms!
    const domeGroup = new THREE.Group();
    domeGroup.position.set(def.pos[0], def.pos[1] + 0.12, def.pos[2]);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 14), domeMat);
    mount.position.y = 0.12;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0b0f14, roughness: 0.12, metalness: 0.9 }));
    dome.position.y = 0.04;
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), ledMat);
    led.position.set(0, -0.02, 0.11);
    domeGroup.add(mount, dome, led);
    scene.add(domeGroup);
    ledMaterials.push(ledMat);

    // 4. Control Room Wall Monitor (3×2 grid)
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const mx = wallCenterX + (col - 1) * (monW + gapX);
    const my = startY - row * (monH + gapY);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(monW + 0.14, monH + 0.36, 0.14), bezelMat);
    frame.position.set(mx, my - 0.06, wallZ);
    camWallGroup.add(frame);

    const shaderMat = new THREE.ShaderMaterial({
      uniforms: {
        tFeed: { value: rt.texture },
        uTime: { value: 0 },
        uMode: { value: 0 }
      },
      vertexShader: CCTV_SHADER_VERT,
      fragmentShader: CCTV_SHADER_FRAG
    });

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(monW, monH - 0.16), shaderMat);
    screen.position.set(mx, my - 0.11, wallZ - 0.08);
    screen.rotation.y = Math.PI; // face North (-Z) toward operator desk
    screen.userData.interact = {
      type: 'cctv',
      camIndex: idx,
      label: `Open ${def.id} (${def.label})`
    };
    camWallGroup.add(screen);
    monitorMeshes.push(screen);
    interactables.push(screen);

    // Header label bar above screen
    const hdr = new THREE.Mesh(
      new THREE.PlaneGeometry(monW, 0.28),
      new THREE.MeshBasicMaterial({ map: createMonitorHeaderTexture(def) })
    );
    hdr.position.set(mx, my + monH / 2 - 0.06, wallZ - 0.08);
    hdr.rotation.y = Math.PI;
    camWallGroup.add(hdr);

    // Offscreen 2D canvas cache for fast CCTV Deck rendering
    const offCanvas = document.createElement('canvas');
    offCanvas.width = FEED_W;
    offCanvas.height = FEED_H;
    const offCtx = offCanvas.getContext('2d');
    const imgData = offCtx.createImageData(FEED_W, FEED_H);

    feeds.push({
      def,
      rt,
      cam,
      domeGroup,
      shaderMat,
      screen,
      offCanvas,
      offCtx,
      imgData,
      pan: 0,
      tilt: 0,
      zoom: 1.0,
      ready: false
    });
  });

  // Back wall frame trim around whole monitor bank
  const bankBack = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 4.05, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0d1218, roughness: 0.65, metalness: 0.5 })
  );
  bankBack.position.set(wallCenterX, 1.72, wallZ + 0.06);
  camWallGroup.add(bankBack);

  // Also make the operator console keyboard/area clickable to open the CCTV deck!
  const consoleHit = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
  consoleHit.position.set(10.4, 1.0, 13.5);
  consoleHit.userData.interact = {
    type: 'cctv',
    camIndex: 'grid',
    label: 'Open CCTV Surveillance Deck'
  };
  scene.add(consoleHit);
  interactables.push(consoleHit);

  // ======================== LIVE FLOORPLAN RADAR ON CONSOLE DESK ========================
  const radarCanvas = document.createElement('canvas');
  radarCanvas.width = 512;
  radarCanvas.height = 320;
  const radarCtx = radarCanvas.getContext('2d');
  const radarTex = new THREE.CanvasTexture(radarCanvas);
  radarTex.colorSpace = THREE.SRGBColorSpace;

  const radarScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.72),
    new THREE.MeshBasicMaterial({ map: radarTex })
  );
  radarScreen.position.copy(radarAnchor);
  radarScreen.rotation.y = Math.PI - 0.18;
  radarScreen.userData.interact = {
    type: 'cctv',
    camIndex: 'grid',
    label: 'Open Live CCTV Deck'
  };
  scene.add(radarScreen);
  interactables.push(radarScreen);
  const radarStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.14), bezelMat);
  radarStand.position.set(radarAnchor.x, 0.93, radarAnchor.z + 0.04);
  scene.add(radarStand);

  function updateRadar(playerState, visitors) {
    const ctx = radarCtx;
    const W = radarCanvas.width;
    const H = radarCanvas.height;
    ctx.fillStyle = '#0a1418';
    ctx.fillRect(0, 0, W, H);

    // Subtle grid
    ctx.strokeStyle = 'rgba(72, 184, 170, 0.09)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const mapX = (x) => ((x + 12) / 43) * (W - 36) + 18;
    const mapZ = (z) => ((z + 9.5) / 28) * (H - 46) + 32;

    const drawRoom = (r, stroke, label) => {
      const rx = mapX(r.minX);
      const ry = mapZ(r.minZ);
      const rw = mapX(r.maxX) - rx;
      const rh = mapZ(r.maxZ) - ry;
      ctx.fillStyle = 'rgba(30, 62, 72, 0.35)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = 'rgba(180, 224, 218, 0.72)';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(label, rx + 8, ry + 18);
    };

    drawRoom(ROOMS.main, '#4faea2', 'MAIN HALL');
    drawRoom(ROOMS.wing, '#4faea2', 'MEMORY WING');
    drawRoom(ROOMS.control, '#d8a656', 'CONTROL');

    // Title
    ctx.fillStyle = '#5fd4c2';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillText('LIVE FLOOR RADAR · ' + (visitors.length + 1) + ' ACTIVE', 18, 20);

    // Draw AI visitors
    for (const v of visitors) {
      ctx.fillStyle = '#7adbd0';
      ctx.beginPath();
      ctx.arc(mapX(v.x), mapZ(v.z), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Player (highlighted amber dot + facing indicator)
    const px = mapX(playerState.x);
    const pz = mapZ(playerState.z);
    ctx.fillStyle = '#f2b857';
    ctx.beginPath();
    ctx.arc(px, pz, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff5df';
    ctx.lineWidth = 2;
    ctx.stroke();

    radarTex.needsUpdate = true;
  }

  function applyFeedOrientation(feed) {
    feed.cam.rotation.y = feed.def.baseYaw + feed.pan;
    feed.cam.rotation.x = THREE.MathUtils.clamp(feed.def.basePitch + feed.tilt, -1.05, 0.25);
    feed.cam.fov = THREE.MathUtils.clamp(feed.def.fov / feed.zoom, 24, 78);
    feed.cam.updateProjectionMatrix();
  }

  // Cached scanline pattern (1 fillRect instead of 180+ per feed!)
  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = 4;
  scanCanvas.height = 4;
  const sctx = scanCanvas.getContext('2d');
  sctx.fillStyle = 'rgba(0,0,0,0.16)';
  sctx.fillRect(0, 0, 4, 1);

  let frameCounter = 0;
  let lastRadarTime = -1;
  let deckNeedsRedraw = true;
  let throttleScale = 1; // 1 = high, 2 = balanced, 4 = eco/low-end

  function renderFeedToTarget(feed, playerAvatar, forceReadback = false) {
    applyFeedOrientation(feed);
    // Temporarily show player avatar so player sees THEMSELVES on CCTV even when in 1st-person view!
    const prevBodyVis = playerAvatar.body.visible;
    playerAvatar.setBodyVisible(true);

    // Hide monitor wall during CCTV passes to prevent framebuffer feedback loops and save draw calls
    const wasWallVis = camWallGroup.visible;
    camWallGroup.visible = false;

    const prevShadowAuto = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;

    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(feed.rt);
    renderer.clear();
    renderer.render(scene, feed.cam);

    if (deckOpen || forceReadback || !feed.ready) {
      renderer.readRenderTargetPixels(feed.rt, 0, 0, FEED_W, FEED_H, pixelBuf);
      // Flip vertically so canvas image matches screen upright
      const dst = feed.imgData.data;
      const rowBytes = FEED_W * 4;
      for (let y = 0; y < FEED_H; y++) {
        const srcOff = (FEED_H - 1 - y) * rowBytes;
        const dstOff = y * rowBytes;
        dst.set(pixelBuf.subarray(srcOff, srcOff + rowBytes), dstOff);
      }
      feed.offCtx.putImageData(feed.imgData, 0, 0);
      feed.ready = true;
      deckNeedsRedraw = true;
    }

    renderer.setRenderTarget(prevTarget);
    renderer.shadowMap.autoUpdate = prevShadowAuto;
    camWallGroup.visible = wasWallVis;
    playerAvatar.setBodyVisible(prevBodyVis);
  }

  function primeAll(playerAvatar) {
    feeds.forEach((f) => renderFeedToTarget(f, playerAvatar, true));
  }

  function update(elapsed, playerState, playerAvatar, visitors) {
    frameCounter += 1;

    // Update subtle LED blinking on ceiling domes
    const blinkOn = Math.floor(elapsed * 2) % 2 === 0;
    for (let i = 0; i < ledMaterials.length; i++) {
      ledMaterials[i].color.setHex((blinkOn || i % 2 === 0) ? 0xff3b30 : 0x55120f);
    }

    // Shader time & grading mode
    for (const f of feeds) {
      f.shaderMat.uniforms.uTime.value = elapsed;
      f.shaderMat.uniforms.uMode.value = mode;
    }

    // Smart adaptive scheduling so gameplay stays silky smooth on every device!
    const nearControl = playerState.z >= 4.8;
    if (deckOpen) {
      if (selectedDeckCam !== 'grid') {
        // Single focused cam: only render THAT camera (6x faster & crisp PTZ!)
        const step = Math.max(1, throttleScale);
        if (frameCounter % step === 0) {
          renderFeedToTarget(feeds[selectedDeckCam], playerAvatar, true);
        }
      } else {
        // 6-cam grid: 1 feed per interval to avoid GPU readback stalls
        const step = Math.max(2, throttleScale + 1);
        if (frameCounter % step === 0) {
          renderFeedToTarget(feeds[rrIndex], playerAvatar, true);
          rrIndex = (rrIndex + 1) % feeds.length;
        }
      }
    } else {
      // Gallery view: throttle heavily when away from Control Room windows/monitors
      const step = nearControl ? Math.max(2, throttleScale * 2) : Math.max(8, throttleScale * 6);
      if (frameCounter % step === 0) {
        renderFeedToTarget(feeds[rrIndex], playerAvatar, false);
        rrIndex = (rrIndex + 1) % feeds.length;
      }
    }

    // Update live console radar at ~8Hz only when player can actually see it
    if (nearControl && (elapsed - lastRadarTime >= 0.125)) {
      lastRadarTime = elapsed;
      updateRadar(playerState, visitors);
    }
  }

  let cachedScanPattern = null;
  let lastDeckClockSec = -1;

  // Draw the fullscreen interactive CCTV Surveillance Deck onto a 2D canvas
  function drawDeck(deckCanvas, elapsed) {
    if (!deckCanvas) return;
    const clockSec = Math.floor(elapsed * 2);
    if (!deckNeedsRedraw && clockSec === lastDeckClockSec) return;
    deckNeedsRedraw = false;
    lastDeckClockSec = clockSec;

    const ctx = deckCanvas.getContext('2d');
    if (!cachedScanPattern) {
      cachedScanPattern = ctx.createPattern(scanCanvas, 'repeat');
    }
    const W = deckCanvas.width;
    const H = deckCanvas.height;
    ctx.fillStyle = '#090d11';
    ctx.fillRect(0, 0, W, H);

    const drawSingleFeed = (feed, x, y, w, h) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();

      if (feed.ready) {
        ctx.drawImage(feed.offCanvas, x, y, w, h);
        // Hardware-accelerated composite grading (works smoothly on ALL browsers incl. iOS Safari!)
        if (mode === 1) {
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = '#000000';
          ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(x, y, w, h);
        } else if (mode === 2) {
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = '#000000';
          ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = '#52ff7d';
          ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = 'rgba(32, 255, 100, 0.08)';
          ctx.fillRect(x, y, w, h);
        }
      }

      // Single-pass tiled scanlines overlay
      if (cachedScanPattern) {
        ctx.fillStyle = cachedScanPattern;
        ctx.fillRect(x, y, w, h);
      }

      // Subtle crosshair reticle in single view
      if (selectedDeckCam !== 'grid') {
        const cx = x + w / 2;
        const cy = y + h / 2;
        ctx.strokeStyle = 'rgba(110, 224, 206, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 8, cy);
        ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 24, cy);
        ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 8);
        ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 24);
        ctx.stroke();
      }

      // Top overlay bar
      ctx.fillStyle = 'rgba(7, 11, 15, 0.72)';
      ctx.fillRect(x, y, w, 32);
      ctx.fillStyle = '#edf3f7';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(`${feed.def.id} · ${feed.def.label.toUpperCase()}`, x + 12, y + 21);

      // Blinking REC dot
      const recOn = clockSec % 2 === 0;
      if (recOn) {
        ctx.fillStyle = '#ff4d45';
        ctx.beginPath();
        ctx.arc(x + w - 58, y + 16, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d7e0e6';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText('REC', x + w - 46, y + 21);

      // Timestamp bottom-right
      const ts = new Date().toLocaleTimeString('en-GB', { hour12: false });
      ctx.fillStyle = 'rgba(7, 11, 15, 0.65)';
      ctx.fillRect(x + w - 116, y + h - 26, 112, 22);
      ctx.fillStyle = '#7adbd0';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(`LIVE ${ts}`, x + w - 108, y + h - 10);

      // Frame border
      ctx.strokeStyle = 'rgba(95, 198, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      ctx.restore();
    };

    if (selectedDeckCam === 'grid') {
      const pad = 10;
      const cellW = (W - pad * 4) / 3;
      const cellH = (H - pad * 3) / 2;
      feeds.forEach((f, i) => {
        const c = i % 3;
        const r = Math.floor(i / 3);
        drawSingleFeed(f, pad + c * (cellW + pad), pad + r * (cellH + pad), cellW, cellH);
      });
    } else {
      const f = feeds[selectedDeckCam];
      if (f) drawSingleFeed(f, 8, 8, W - 16, H - 16);
    }
  }

  function setMode(nextMode) {
    if (nextMode === 'mono') mode = 1;
    else if (nextMode === 'night') mode = 2;
    else mode = 0;
    deckNeedsRedraw = true;
  }

  function setDeckState(isOpen, camIdx = 'grid') {
    deckOpen = isOpen;
    selectedDeckCam = camIdx;
    deckNeedsRedraw = true;
  }

  function setThrottleScale(scale) {
    throttleScale = Math.max(1, Math.min(6, Math.round(scale)));
  }

  function adjustPTZ(camIdx, action, value) {
    const f = feeds[camIdx];
    if (!f) return;
    if (action === 'left') f.pan = THREE.MathUtils.clamp(f.pan + 0.16, -0.95, 0.95);
    else if (action === 'right') f.pan = THREE.MathUtils.clamp(f.pan - 0.16, -0.95, 0.95);
    else if (action === 'up') f.tilt = THREE.MathUtils.clamp(f.tilt + 0.12, -0.45, 0.32);
    else if (action === 'down') f.tilt = THREE.MathUtils.clamp(f.tilt - 0.12, -0.45, 0.32);
    else if (action === 'reset') { f.pan = 0; f.tilt = 0; f.zoom = 1.0; }
    else if (action === 'zoom') f.zoom = THREE.MathUtils.clamp(Number(value) || 1.0, 1.0, 2.4);
    applyFeedOrientation(f);
    deckNeedsRedraw = true;
    return { pan: f.pan, tilt: f.tilt, zoom: f.zoom };
  }

  function getDeckCamAt(normX, normY) {
    if (selectedDeckCam !== 'grid') return null;
    const col = Math.min(2, Math.max(0, Math.floor(normX * 3)));
    const row = Math.min(1, Math.max(0, Math.floor(normY * 2)));
    return row * 3 + col;
  }

  return {
    feeds,
    primeAll,
    update,
    drawDeck,
    setMode,
    setDeckState,
    setThrottleScale,
    adjustPTZ,
    getDeckCamAt
  };
}
