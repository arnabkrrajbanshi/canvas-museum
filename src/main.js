import * as THREE from 'three';
import { buildMuseumArchitecture } from './museumBuilder.js';
import { buildArtifactsAndCanvases } from './artifacts.js';
import { createVisitorAvatar } from './avatars.js';
import { createVisitorsAI } from './visitorsAI.js';
import { createCCTVSystem } from './cctvSystem.js';
import { createPlayerController } from './controls.js';
import { createMuseumAudio } from './audio.js';
import { createMuseumUI } from './ui.js';
import { MUSEUM_CONFIG } from './config.js';
import { createMuseumEnvTexture } from './textures.js';
import { loadBlenderAsset, RAYTRACED_RENDERS } from './blenderAssets.js';

const canvas = document.getElementById('museum-canvas');

// Universal fallback for older/restricted devices where WebGL is disabled or unavailable
function showNonWebGLFallback() {
  const arrival = document.getElementById('arrival-overlay');
  const rendersModal = document.getElementById('renders-modal');
  const img = document.getElementById('renders-img');
  const title = document.getElementById('renders-title');
  const notes = document.getElementById('renders-notes');
  const enterBtn = document.getElementById('enter-museum-btn');
  if (enterBtn) {
    enterBtn.textContent = 'WebGL Unavailable — Browse Raytraced Renders';
    enterBtn.addEventListener('click', () => rendersModal?.classList.remove('hidden'));
  }
  if (arrival) arrival.classList.add('hidden');
  if (img) img.src = RAYTRACED_RENDERS[0].src;
  if (title) title.textContent = RAYTRACED_RENDERS[0].title;
  if (notes) notes.textContent = '3D WebGL is unavailable on this device. Viewing Blender Cycles photorealistic renders instead.';
  if (rendersModal) rendersModal.classList.remove('hidden');
}

// ======================== DEVICE CAPABILITY DETECTION ========================
const isMobileOrTouch =
  window.matchMedia?.('(pointer: coarse)').matches ||
  /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
const lowCoreCount = (navigator.hardwareConcurrency || 8) <= 4;
const lowMem = (navigator.deviceMemory || 8) <= 4;
const isLowTierDevice = isMobileOrTouch || lowCoreCount || lowMem;
const rawDpr = window.devicePixelRatio || 1;

// Quality presets (Auto dynamically adapts resolution + CCTV throttle based on live FPS!)
const QUALITY_MODES = ['Auto', 'High', 'Smooth', 'Eco'];
let qualityIndex = 0; // 'Auto'
let dynamicDpr = isLowTierDevice ? Math.min(rawDpr, 1.0) : Math.min(rawDpr, 1.5);
const minAutoDpr = 0.72;
const maxAutoDpr = isLowTierDevice ? Math.min(rawDpr, 1.25) : Math.min(rawDpr, 1.6);

// Renderer setup with graceful WebGL fallback
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isLowTierDevice,
    powerPreference: 'high-performance',
    stencil: false
  });
} catch {
  showNonWebGLFallback();
  throw new Error('WebGL unavailable; switched to Blender Cycles Render Gallery.');
}
renderer.setPixelRatio(dynamicDpr);
renderer.setSize(window.innerWidth, window.innerHeight);

// Static baked shadow map: rendered once at boot & on lighting mode switch (0 per-frame shadow cost!)
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = isLowTierDevice ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Graceful recovery if mobile OS reclaims WebGL context
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
}, false);
canvas.addEventListener('webglcontextrestored', () => {
  renderer.shadowMap.needsUpdate = true;
}, false);

// Scene & camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfd8cb);
scene.fog = new THREE.Fog(0xdfd8cb, 26, 56);

// Museum Image-Based Lighting (PMREM) driving realistic brass, glass & floor reflections on every device
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
const dayEnvRT = pmrem.fromEquirectangular(createMuseumEnvTexture(false));
const eveningEnvRT = pmrem.fromEquirectangular(createMuseumEnvTexture(true));
scene.environment = dayEnvRT.texture;
scene.environmentIntensity = 0.78;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.12, 85);

// ======================== CURATED LOW-COST LIGHTING ========================
// Total real-time lights kept to 6 (down from 22!) so mobile & integrated GPUs fly smoothly.
const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x9b8b74, 0.98);
scene.add(hemiLight);

const sunKey = new THREE.DirectionalLight(0xfff1d6, 0.92);
sunKey.position.set(8, 16, 6);
sunKey.castShadow = true;
const shadowRes = isLowTierDevice ? 512 : 1024;
sunKey.shadow.mapSize.width = shadowRes;
sunKey.shadow.mapSize.height = shadowRes;
sunKey.shadow.camera.near = 1;
sunKey.shadow.camera.far = 40;
sunKey.shadow.camera.left = -18;
sunKey.shadow.camera.right = 32;
sunKey.shadow.camera.top = 18;
sunKey.shadow.camera.bottom = -18;
sunKey.shadow.bias = -0.0005;
scene.add(sunKey);

// Room fill point lights so both galleries & control room read crisply
const mainFill = new THREE.PointLight(0xfff4df, 19, 30, 1.35);
mainFill.position.set(0, 4.4, 0);
scene.add(mainFill);

const wingFill = new THREE.PointLight(0xffe9c8, 19, 30, 1.35);
wingFill.position.set(19.8, 4.4, 0);
scene.add(wingFill);

const controlFill = new THREE.PointLight(0x88d4cc, 12, 22, 1.45);
controlFill.position.set(10.4, 3.1, 13.6);
scene.add(controlFill);

// ======================== BUILD MUSEUM WORLD ========================
const arch = buildMuseumArchitecture(scene);
const { interactables, animatedArtifacts, wallSpotlights, photoMaterials, spotWashMat } = buildArtifactsAndCanvases(scene);

// Main character (every visitor is the main character!)
const playerAvatar = createVisitorAvatar({
  jacketColor: MUSEUM_CONFIG.visitorColors[0].hex,
  pantsColor: '#252930',
  skinColor: '#c9936c',
  hairColor: '#1c1714',
  hasBag: true,
  hasCap: true,
  isPlayer: true
});
scene.add(playerAvatar.root);

// Autonomous AI crowd
const visitorsAI = createVisitorsAI(scene);

// Live CCTV Surveillance System (6 physical dome cameras + monitor wall + console radar)
const cctvSystem = createCCTVSystem(scene, renderer, interactables, arch.consoleRadarAnchor);
cctvSystem.setThrottleScale(isLowTierDevice ? 3 : 2);

// Audio
const audio = createMuseumAudio();

// Lighting mode switcher (Gallery Day <-> Evening Spotlight)
function setEveningMode(isEvening) {
  if (isEvening) {
    scene.background.set(0x16181d);
    scene.fog.color.set(0x16181d);
    scene.environment = eveningEnvRT.texture;
    scene.environmentIntensity = 0.48;
    hemiLight.intensity = 0.28;
    sunKey.intensity = 0.16;
    mainFill.intensity = 5.2;
    wingFill.intensity = 5.0;
    mainFill.color.set(0xffd79b);
    wingFill.color.set(0xffd08f);
    controlFill.intensity = 8.5;
    arch.dayEmissiveRefs.skylightMat.emissiveIntensity = 0.08;
    arch.dayEmissiveRefs.skylightMat.color.set(0x283140);
    wallSpotlights.forEach((s) => { s.intensity = 4.6; });
    spotWashMat.opacity = 0.72;
    photoMaterials.forEach((m) => { m.emissiveIntensity = 0.42; });
    renderer.toneMappingExposure = 1.04;
  } else {
    scene.background.set(0xdfd8cb);
    scene.fog.color.set(0xdfd8cb);
    scene.environment = dayEnvRT.texture;
    scene.environmentIntensity = 0.78;
    hemiLight.intensity = 0.98;
    sunKey.intensity = 0.92;
    mainFill.intensity = 19;
    wingFill.intensity = 19;
    mainFill.color.set(0xfff4df);
    wingFill.color.set(0xffe9c8);
    controlFill.intensity = 12;
    arch.dayEmissiveRefs.skylightMat.emissiveIntensity = 0.9;
    arch.dayEmissiveRefs.skylightMat.color.set(0xfff8ea);
    wallSpotlights.forEach((s) => { s.intensity = 2.2; });
    spotWashMat.opacity = 0.36;
    photoMaterials.forEach((m) => { m.emissiveIntensity = 0.14; });
    renderer.toneMappingExposure = 1.06;
  }
  renderer.shadowMap.needsUpdate = true;
}

// Optional Blender-authored GLB integration check (ready for custom Blender exports dropped in public/models/)
loadBlenderAsset('./models/friendship_monument.glb', { envMapIntensity: 1.35 }).then((obj) => {
  window.__BLENDER_GLB__ = obj ? 'loaded' : 'procedural-fallback';
});

// Quality mode switcher
function applyQualityPreset(mode) {
  if (mode === 'High') {
    dynamicDpr = Math.min(rawDpr, 1.75);
    cctvSystem.setThrottleScale(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.needsUpdate = true;
  } else if (mode === 'Smooth') {
    dynamicDpr = Math.min(rawDpr, 1.0);
    cctvSystem.setThrottleScale(2);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.needsUpdate = true;
  } else if (mode === 'Eco') {
    dynamicDpr = 0.75;
    cctvSystem.setThrottleScale(4);
    renderer.shadowMap.enabled = false;
  } else {
    // Auto starts from smart device tier
    dynamicDpr = isLowTierDevice ? Math.min(rawDpr, 1.0) : Math.min(rawDpr, 1.5);
    cctvSystem.setThrottleScale(isLowTierDevice ? 3 : 2);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.needsUpdate = true;
  }
  renderer.setPixelRatio(dynamicDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
}

function cycleQuality() {
  qualityIndex = (qualityIndex + 1) % QUALITY_MODES.length;
  const label = QUALITY_MODES[qualityIndex];
  applyQualityPreset(label);
  return label;
}

// Wire controller & UI
let ui;
const controller = createPlayerController({
  camera,
  domElement: canvas,
  playerAvatar,
  interactables,
  onInteract: (info) => ui?.handleInteract(info),
  onHoverChange: (info) => ui?.handleHoverChange(info),
  onPovChange: (pov) => ui?.updatePovUI(pov),
  onStep: () => audio.playStep()
});

ui = createMuseumUI({
  controller,
  playerAvatar,
  cctvSystem,
  audio,
  onLightingToggle: setEveningMode,
  onQualityCycle: cycleQuality
});

// Bake shadow map once and prime all 6 CCTV monitors immediately
renderer.shadowMap.needsUpdate = true;
cctvSystem.primeAll(playerAvatar);

// Resize handling (debounced cleanly via rAF flag)
let resizePending = false;
window.addEventListener('resize', () => { resizePending = true; });

// Pause animation loop when tab is hidden to save battery on phones & laptops
let tabHidden = document.hidden;
document.addEventListener('visibilitychange', () => {
  tabHidden = document.hidden;
  if (!tabHidden) clock.getDelta(); // reset delta after returning
});

// ======================== ADAPTIVE FPS MONITOR & LOOP ========================
const clock = new THREE.Clock();
let elapsed = 0;
let fpsAccum = 0;
let fpsFrames = 0;
let lastFps = 60;

window.__MUSEUM_PERF__ = {
  get fps() { return lastFps; },
  get quality() { return QUALITY_MODES[qualityIndex]; },
  get dpr() { return Number(dynamicDpr.toFixed(2)); },
  get lights() { return 6; },
  get isLowTierDevice() { return isLowTierDevice; }
};

function animate() {
  requestAnimationFrame(animate);
  if (tabHidden) return;

  if (resizePending) {
    resizePending = false;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;

  // Rolling FPS measurement & Auto dynamic resolution scaler
  fpsAccum += rawDt;
  fpsFrames += 1;
  if (fpsAccum >= 1.2) {
    lastFps = Math.round(fpsFrames / fpsAccum);
    fpsAccum = 0;
    fpsFrames = 0;

    if (QUALITY_MODES[qualityIndex] === 'Auto') {
      if (lastFps < 38 && dynamicDpr > minAutoDpr) {
        dynamicDpr = Math.max(minAutoDpr, dynamicDpr - 0.14);
        renderer.setPixelRatio(dynamicDpr);
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        cctvSystem.setThrottleScale(4);
      } else if (lastFps >= 55 && dynamicDpr < maxAutoDpr) {
        dynamicDpr = Math.min(maxAutoDpr, dynamicDpr + 0.08);
        renderer.setPixelRatio(dynamicDpr);
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        cctvSystem.setThrottleScale(isLowTierDevice ? 2 : 1);
      }
    }
  }

  // Gently animate sculptural artifacts
  for (const a of animatedArtifacts) {
    if (a.type === 'orbit') {
      a.obj.rotation.y = elapsed * a.speed;
      a.obj.children.forEach((child, idx) => {
        if (idx > 0) child.rotation.z += dt * (0.22 + idx * 0.08);
      });
    } else if (a.type === 'spinY') {
      a.obj.rotation.y = elapsed * a.speed;
    } else if (a.type === 'spinZ') {
      a.obj.rotation.z = elapsed * a.speed;
    } else if (a.type === 'oscillateY') {
      a.obj.rotation.y = a.baseRot + Math.sin(elapsed * a.speed) * 0.35;
    } else if (a.type === 'emissivePulse') {
      a.obj.emissiveIntensity = a.base + Math.sin(elapsed * 3.1) * 0.22;
    }
  }

  // Blink server rack LEDs subtly only when near/in Control Room
  if (controller.state.z >= 4.0) {
    arch.serverLeds.forEach((mat, i) => {
      const on = Math.sin(elapsed * (2.5 + (i % 4) * 1.1) + i) > 0;
      mat.color.setHex(i % 3 === 0 ? (on ? 0xf2a649 : 0x5c3c16) : (on ? 0x45d3b5 : 0x184c42));
    });
  }

  // Update player & AI visitors
  controller.update(dt, elapsed);
  visitorsAI.update(dt, elapsed, { x: controller.state.x, z: controller.state.z });

  // Update live CCTV feeds (proximity/focus throttled!) & Control Room radar
  const visitorPositions = visitorsAI.getPositions();
  cctvSystem.update(elapsed, controller.state, playerAvatar, visitorPositions);

  // Render main viewport
  renderer.render(scene, camera);

  // Update HUD & minimap & CCTV deck canvas (if open)
  ui.updateHUD(elapsed, controller.state, visitorPositions);
}

animate();
