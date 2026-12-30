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
  uniform int uMode;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;
    vec3 col = texture2D(tFeed, uv).rgb;
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    if (uMode == 0) {
      col = mix(vec3(luma), col, 0.74) * vec3(0.95, 1.01, 1.03);
      col = pow(max(col, vec3(0.0)), vec3(0.92)) * 1.08;
    } else if (uMode == 1) {
      col = pow(vec3(max(luma * 1.08, 0.0)), vec3(1.06));
    } else {
      float nv = pow(max(luma, 0.0), 0.78) * 1.35;
      col = vec3(nv * 0.24, nv * 1.05, nv * 0.36);
    }
    col -= sin(uv.y * 240.0) * 0.045;
    col += (hash(uv * 220.0 + fract(uTime * 1.7)) - 0.5) * 0.05;
    vec2 v = uv - 0.5;
    col *= clamp(1.0 - dot(v, v) * 0.75, 0.55, 1.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const CCTV_CAMERA_DEFS = [
  { id: 'CAM-01', room: 'Main Hall', label: 'Subhajit Hall Entrance', pos: [-9.1, 4.75, 6.8], target: [1.0, 1.7, -2.5], fov: 62 },
  { id: 'CAM-02', room: 'Main Hall', label: 'Subhajit Hall Center', pos: [9.1, 4.75, -6.8], target: [-2.8, 1.65, 1.2], fov: 62 },
  { id: 'CAM-03', room: 'World Treasures', label: 'Tutankhamun & Rosetta', pos: [11.7, 5.1, -6.8], target: [21.2, 1.6, 0.2], fov: 64 },
  { id: 'CAM-04', room: 'World Treasures', label: 'Ashoka & Fabergé', pos: [29.8, 5.1, 6.8], target: [20.0, 1.6, -1.6], fov: 64 },
  { id: 'CAM-05', room: 'Memory Wing', label: 'Memory Wing 2021–22', pos: [48.5, 4.75, 6.8], target: [39.0, 1.6, -1.6], fov: 64 },
  { id: 'CAM-06', room: 'Control Room', label: 'Control Room Interior', pos: [20.4, 3.4, 16.1], target: [11.4, 1.15, 11.4], fov: 68 }
];

function createMonitorHeaderTexture(camDef) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 56;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0e1419'; ctx.fillRect(0, 0, 512, 56);
  ctx.fillStyle = '#e8eef2'; ctx.font = '600 24px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle';
  ctx.fillText(camDef.id, 16, 29);
  ctx.fillStyle = '#6ec6b8'; ctx.font = '500 17px "Inter", sans-serif';
  ctx.fillText(camDef.label.toUpperCase(), 132, 29);
  ctx.fillStyle = '#ef5350'; ctx.beginPath(); ctx.arc(442, 28, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d4dde4'; ctx.font = '500 16px "JetBrains Mono", monospace'; ctx.fillText('REC', 456, 29);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCCTVSystem(scene, renderer, interactables, radarAnchor) {
  const feeds = [];
  const ledMaterials = [];
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.4, metalness: 0.65 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.25, metalness: 0.7 });

  let mode = 0;
  let rrIndex = 0;
  let deckOpen = false;
  let selectedDeckCam = 'grid';
  let frameCounter = 0;
  let lastRadarTime = -1;
  let deckNeedsRedraw = true;
  let throttleScale = 2;

  const pixelBuf = new Uint8Array(FEED_W * FEED_H * 4);
  const camWallGroup = new THREE.Group();
  scene.add(camWallGroup);

  const cols = 3;
  const monW = 4.25;
  const monH = 1.6;
  const gapX = 0.34;
  const gapY = 0.24;
  const wallCenterX = 12.4;
  const wallZ = 16.76;
  const startY = 2.86;

  CCTV_CAMERA_DEFS.forEach((def, idx) => {
    const rt = new THREE.WebGLRenderTarget(FEED_W, FEED_H, {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: true
    });
    const cam = new THREE.PerspectiveCamera(def.fov, FEED_W / FEED_H, 0.25, 62);
    cam.position.set(def.pos[0], def.pos[1], def.pos[2]);
    cam.rotation.order = 'YXZ';
    cam.lookAt(def.target[0], def.target[1], def.target[2]);
    def.baseYaw = cam.rotation.y;
    def.basePitch = cam.rotation.x;

    // Physical ceiling dome camera
    const domeGroup = new THREE.Group();
    domeGroup.position.set(def.pos[0], def.pos[1] + 0.14, def.pos[2]);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 12), domeMat);
    mount.position.y = 0.12;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), domeMat);
    dome.position.y = 0.04;
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), ledMat);
    led.position.set(0, -0.02, 0.11);
    domeGroup.add(mount, dome, led);
    scene.add(domeGroup);
    ledMaterials.push(ledMat);

    // Control Room Wall Monitor (mirrored index so CAM-01..03 sit left-to-right from the desk!)
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const mx = wallCenterX + (1 - col) * (monW + gapX);
    const my = startY - row * (monH + gapY);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(monW + 0.14, monH + 0.36, 0.14), bezelMat);
    frame.position.set(mx, my - 0.06, wallZ);
    camWallGroup.add(frame);

    const shaderMat = new THREE.ShaderMaterial({
      uniforms: { tFeed: { value: rt.texture }, uTime: { value: 0 }, uMode: { value: 0 } },
      vertexShader: CCTV_SHADER_VERT, fragmentShader: CCTV_SHADER_FRAG
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(monW, monH - 0.16), shaderMat);
    screen.position.set(mx, my - 0.11, wallZ - 0.08);
    screen.rotation.y = Math.PI;
    screen.userData.interact = { type: 'cctv', camIndex: idx, label: `Open ${def.id} (${def.label})` };
    camWallGroup.add(screen);
    interactables.push(screen);

    const hdr = new THREE.Mesh(new THREE.PlaneGeometry(monW, 0.28), new THREE.MeshBasicMaterial({ map: createMonitorHeaderTexture(def) }));
    hdr.position.set(mx, my + monH / 2 - 0.06, wallZ - 0.08);
    hdr.rotation.y = Math.PI;
    camWallGroup.add(hdr);

    const offCanvas = document.createElement('canvas');
    offCanvas.width = FEED_W; offCanvas.height = FEED_H;
    const offCtx = offCanvas.getContext('2d');
    const imgData = offCtx.createImageData(FEED_W, FEED_H);

    feeds.push({ def, rt, cam, shaderMat, offCanvas, offCtx, imgData, pan: 0, tilt: 0, zoom: 1.0, ready: false });
  });

  const bankBack = new THREE.Mesh(new THREE.BoxGeometry(14.2, 4.2, 0.08), new THREE.MeshStandardMaterial({ color: 0x0c1117, roughness: 0.65, metalness: 0.5 }));
  bankBack.position.set(wallCenterX, 1.76, wallZ + 0.06);
  camWallGroup.add(bankBack);

  const consoleHit = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.2, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
  consoleHit.position.set(12.4, 1.0, 13.5);
  consoleHit.userData.interact = { type: 'cctv', camIndex: 'grid', label: 'Open CCTV Surveillance Deck' };
  scene.add(consoleHit);
  interactables.push(consoleHit);

  // Live 4-Room Floorplan Radar on Console Desk
  const radarCanvas = document.createElement('canvas');
  radarCanvas.width = 512; radarCanvas.height = 280;
  const radarCtx = radarCanvas.getContext('2d');
  const radarTex = new THREE.CanvasTexture(radarCanvas);
  radarTex.colorSpace = THREE.SRGBColorSpace;
  const radarScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.62), new THREE.MeshBasicMaterial({ map: radarTex }));
  radarScreen.position.copy(radarAnchor);
  radarScreen.rotation.order = 'YXZ';
  radarScreen.rotation.y = Math.PI - 0.24;
  radarScreen.rotation.x = -0.32;
  radarScreen.userData.interact = { type: 'cctv', camIndex: 'grid', label: 'Open Live CCTV Deck' };
  scene.add(radarScreen);
  interactables.push(radarScreen);

  function updateRadar(playerState, visitors) {
    const ctx = radarCtx;
    const W = radarCanvas.width, H = radarCanvas.height;
    ctx.fillStyle = '#091318'; ctx.fillRect(0, 0, W, H);
    const mapX = (x) => ((x + 11.5) / 63.0) * (W - 28) + 14;
    const mapZ = (z) => ((z + 9.2) / 28.0) * (H - 44) + 30;
    const drawRoom = (r, stroke, label) => {
      const rx = mapX(r.minX), ry = mapZ(r.minZ), rw = mapX(r.maxX) - rx, rh = mapZ(r.maxZ) - ry;
      ctx.fillStyle = 'rgba(30,62,72,0.36)'; ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = 'rgba(186,228,220,0.78)'; ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(label, rx + 5, ry + 14);
    };
    drawRoom(ROOMS.main, '#4faea2', 'MAIN');
    drawRoom(ROOMS.treasures, '#d8b05e', 'TREASURES');
    drawRoom(ROOMS.wing, '#4faea2', 'MEMORY');
    drawRoom(ROOMS.control, '#56c5b8', 'CONTROL');
    ctx.fillStyle = '#5fd4c2'; ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(`LIVE 4-WING RADAR · ${visitors.length + 1} ACTIVE`, 14, 20);
    ctx.fillStyle = '#7adbd0';
    for (const v of visitors) {
      ctx.beginPath(); ctx.arc(mapX(v.x), mapZ(v.z), 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f2b857';
    ctx.beginPath(); ctx.arc(mapX(playerState.x), mapZ(playerState.z), 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 2; ctx.stroke();
    radarTex.needsUpdate = true;
  }

  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = 4; scanCanvas.height = 4;
  const sctx = scanCanvas.getContext('2d');
  sctx.fillStyle = 'rgba(0,0,0,0.16)'; sctx.fillRect(0, 0, 4, 1);
  let cachedScanPattern = null;
  let lastDeckClockSec = -1;

  function applyFeedOrientation(f) {
    f.cam.rotation.y = f.def.baseYaw + f.pan;
    f.cam.rotation.x = THREE.MathUtils.clamp(f.def.basePitch + f.tilt, -1.05, 0.25);
    f.cam.fov = THREE.MathUtils.clamp(f.def.fov / f.zoom, 24, 78);
    f.cam.updateProjectionMatrix();
  }

  function renderFeedToTarget(feed, playerAvatar, forceReadback = false) {
    applyFeedOrientation(feed);
    const prevBodyVis = playerAvatar.body.visible;
    playerAvatar.setBodyVisible(true);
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
      const dst = feed.imgData.data;
      const rowBytes = FEED_W * 4;
      for (let y = 0; y < FEED_H; y++) {
        dst.set(pixelBuf.subarray((FEED_H - 1 - y) * rowBytes, (FEED_H - y) * rowBytes), y * rowBytes);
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
    const blinkOn = Math.floor(elapsed * 2) % 2 === 0;
    for (let i = 0; i < ledMaterials.length; i++) {
      ledMaterials[i].color.setHex((blinkOn || i % 2 === 0) ? 0xff3b30 : 0x55120f);
    }
    for (const f of feeds) {
      f.shaderMat.uniforms.uTime.value = elapsed;
      f.shaderMat.uniforms.uMode.value = mode;
    }
    const nearControl = playerState.z >= 4.8 && playerState.x <= 22.5;
    if (deckOpen) {
      if (selectedDeckCam !== 'grid') {
        if (frameCounter % Math.max(1, throttleScale) === 0) {
          renderFeedToTarget(feeds[selectedDeckCam], playerAvatar, true);
        }
      } else if (frameCounter % Math.max(2, throttleScale + 1) === 0) {
        renderFeedToTarget(feeds[rrIndex], playerAvatar, true);
        rrIndex = (rrIndex + 1) % feeds.length;
      }
    } else {
      const step = nearControl ? Math.max(2, throttleScale * 2) : Math.max(10, throttleScale * 6);
      if (frameCounter % step === 0) {
        renderFeedToTarget(feeds[rrIndex], playerAvatar, false);
        rrIndex = (rrIndex + 1) % feeds.length;
      }
    }
    if (nearControl && elapsed - lastRadarTime >= 0.125) {
      lastRadarTime = elapsed;
      updateRadar(playerState, visitors);
    }
  }

  function drawDeck(deckCanvas, elapsed) {
    if (!deckCanvas) return;
    const clockSec = Math.floor(elapsed * 2);
    if (!deckNeedsRedraw && clockSec === lastDeckClockSec) return;
    deckNeedsRedraw = false;
    lastDeckClockSec = clockSec;
    const ctx = deckCanvas.getContext('2d');
    if (!cachedScanPattern) cachedScanPattern = ctx.createPattern(scanCanvas, 'repeat');
    const W = deckCanvas.width, H = deckCanvas.height;
    ctx.fillStyle = '#090d11'; ctx.fillRect(0, 0, W, H);

    const drawFeed = (feed, x, y, w, h) => {
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      if (feed.ready) {
        ctx.drawImage(feed.offCanvas, x, y, w, h);
        if (mode === 1) {
          ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = 'source-over';
        } else if (mode === 2) {
          ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#52ff7d'; ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      if (cachedScanPattern) { ctx.fillStyle = cachedScanPattern; ctx.fillRect(x, y, w, h); }
      if (selectedDeckCam !== 'grid') {
        const cx = x + w / 2, cy = y + h / 2;
        ctx.strokeStyle = 'rgba(110,224,206,0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 8, cy); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 24, cy);
        ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 24);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(7,11,15,0.74)'; ctx.fillRect(x, y, w, 32);
      ctx.fillStyle = '#edf3f7'; ctx.font = '600 13.5px "JetBrains Mono", monospace';
      ctx.fillText(`${feed.def.id} · ${feed.def.label.toUpperCase()}`, x + 12, y + 21);
      if (clockSec % 2 === 0) {
        ctx.fillStyle = '#ff4d45'; ctx.beginPath(); ctx.arc(x + w - 58, y + 16, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#d7e0e6'; ctx.font = '500 12.5px "JetBrains Mono", monospace';
      ctx.fillText('REC', x + w - 46, y + 21);
      const ts = new Date().toLocaleTimeString('en-GB', { hour12: false });
      ctx.fillStyle = 'rgba(7,11,15,0.65)'; ctx.fillRect(x + w - 116, y + h - 26, 112, 22);
      ctx.fillStyle = '#7adbd0'; ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(`LIVE ${ts}`, x + w - 108, y + h - 10);
      ctx.strokeStyle = 'rgba(95,198,184,0.36)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      ctx.restore();
    };

    if (selectedDeckCam === 'grid') {
      const pad = 10, cw = (W - pad * 4) / 3, ch = (H - pad * 3) / 2;
      feeds.forEach((f, i) => drawFeed(f, pad + (i % 3) * (cw + pad), pad + Math.floor(i / 3) * (ch + pad), cw, ch));
    } else if (feeds[selectedDeckCam]) {
      drawFeed(feeds[selectedDeckCam], 8, 8, W - 16, H - 16);
    }
  }

  return {
    feeds,
    primeAll,
    refreshWallTextures(playerAvatar) {
      feeds.forEach((f) => renderFeedToTarget(f, playerAvatar, deckOpen));
    },
    update,
    drawDeck,
    setMode(m) { mode = m === 'mono' ? 1 : m === 'night' ? 2 : 0; deckNeedsRedraw = true; },
    setDeckState(open, cam = 'grid') { deckOpen = open; selectedDeckCam = cam; deckNeedsRedraw = true; },
    setThrottleScale(s) { throttleScale = Math.max(1, Math.min(6, Math.round(s))); },
    adjustPTZ(idx, action, val) {
      const f = feeds[idx]; if (!f) return;
      if (action === 'left') f.pan = THREE.MathUtils.clamp(f.pan + 0.16, -0.95, 0.95);
      else if (action === 'right') f.pan = THREE.MathUtils.clamp(f.pan - 0.16, -0.95, 0.95);
      else if (action === 'up') f.tilt = THREE.MathUtils.clamp(f.tilt + 0.12, -0.45, 0.32);
      else if (action === 'down') f.tilt = THREE.MathUtils.clamp(f.tilt - 0.12, -0.45, 0.32);
      else if (action === 'reset') { f.pan = 0; f.tilt = 0; f.zoom = 1.0; }
      else if (action === 'zoom') f.zoom = THREE.MathUtils.clamp(Number(val) || 1.0, 1.0, 2.4);
      applyFeedOrientation(f); deckNeedsRedraw = true;
      return { pan: f.pan, tilt: f.tilt, zoom: f.zoom };
    },
    getDeckCamAt(nx, ny) {
      if (selectedDeckCam !== 'grid') return null;
      return Math.min(1, Math.max(0, Math.floor(ny * 2))) * 3 + Math.min(2, Math.max(0, Math.floor(nx * 3)));
    }
  };
}
