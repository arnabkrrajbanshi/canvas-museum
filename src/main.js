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

function showNonWebGLFallback() {
  const arrival = document.getElementById('arrival-overlay');
  const rendersModal = document.getElementById('renders-modal');
  const img = document.getElementById('renders-img');
  const title = document.getElementById('renders-title');
  const notes = document.getElementById('renders-notes');
  if (arrival) arrival.classList.add('hidden');
  if (img) img.src = RAYTRACED_RENDERS[0].src;
  if (title) title.textContent = RAYTRACED_RENDERS[0].title;
  if (notes) notes.textContent = '3D WebGL is unavailable on this device. Viewing Blender Cycles photorealistic renders instead.';
  if (rendersModal) rendersModal.classList.remove('hidden');
}

const isMobileOrTouch = window.matchMedia?.('(pointer: coarse)').matches || /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
const isLowTierDevice = isMobileOrTouch || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const rawDpr = window.devicePixelRatio || 1;

const QUALITY_MODES = ['Auto', 'High', 'Smooth', 'Eco'];
let qualityIndex = 0;
let dynamicDpr = isLowTierDevice ? Math.min(rawDpr, 1.0) : Math.min(rawDpr, 1.5);
const minAutoDpr = 0.72;
const maxAutoDpr = isLowTierDevice ? Math.min(rawDpr, 1.25) : Math.min(rawDpr, 1.6);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !isLowTierDevice, powerPreference: 'high-performance', stencil: false });
} catch {
  showNonWebGLFallback();
  throw new Error('WebGL unavailable; switched to Blender Cycles Render Gallery.');
}
renderer.setPixelRatio(dynamicDpr);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = isLowTierDevice ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), false);
canvas.addEventListener('webglcontextrestored', () => { renderer.shadowMap.needsUpdate = true; }, false);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfd8cb);
scene.fog = new THREE.Fog(0xdfd8cb, 32, 72);

// Museum Atrium IBL Environment Maps (swapped live on Day <-> Evening!)
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
const dayEnvRT = pmrem.fromEquirectangular(createMuseumEnvTexture(false));
const eveningEnvRT = pmrem.fromEquirectangular(createMuseumEnvTexture(true));
scene.environment = dayEnvRT.texture;
scene.environmentIntensity = 0.82;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.12, 98);

// Curated Low-Cost Lighting across ALL 4 rooms (7 real-time lights total — super fast on every device!)
const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x8b7b65, 1.0);
scene.add(hemiLight);

const sunKey = new THREE.DirectionalLight(0xfff1d6, 0.9);
sunKey.position.set(16, 18, 10);
sunKey.castShadow = true;
const shadowRes = isLowTierDevice ? 512 : 1024;
sunKey.shadow.mapSize.set(shadowRes, shadowRes);
sunKey.shadow.camera.near = 1;
sunKey.shadow.camera.far = 55;
sunKey.shadow.camera.left = -26;
sunKey.shadow.camera.right = 46;
sunKey.shadow.camera.top = 22;
sunKey.shadow.camera.bottom = -22;
sunKey.shadow.bias = -0.0005;
scene.add(sunKey);

const mainFill = new THREE.PointLight(0xfff4df, 18, 30, 1.35);
mainFill.position.set(0, 4.7, 0);
const treasuresFill = new THREE.PointLight(0xffeed0, 22, 34, 1.32);
treasuresFill.position.set(20.8, 5.0, 0);
const wingFill = new THREE.PointLight(0xffe9c8, 18, 30, 1.35);
wingFill.position.set(40.6, 4.7, 0);
const controlFill = new THREE.PointLight(0x88d4cc, 13, 24, 1.45);
controlFill.position.set(12.4, 3.2, 13.6);
scene.add(mainFill, treasuresFill, wingFill, controlFill);

// Floating golden dust motes drifting softly through the skylight sunbeams (1 GPU draw call!)
const moteCount = isLowTierDevice ? 110 : 220;
const motePos = new Float32Array(moteCount * 3);
for (let i = 0; i < moteCount; i++) {
  motePos[i * 3] = -8 + Math.random() * 55;
  motePos[i * 3 + 1] = 0.6 + Math.random() * 4.5;
  motePos[i * 3 + 2] = -6.5 + Math.random() * 13.0;
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const moteMat = new THREE.PointsMaterial({
  color: 0xffe8b0, size: 0.048, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
});
const dustMotes = new THREE.Points(moteGeo, moteMat);
scene.add(dustMotes);

// Build world
const arch = buildMuseumArchitecture(scene);
const { interactables, animatedArtifacts, wallSpotlights, photoMaterials, spotWashMat } = buildArtifactsAndCanvases(scene);

// Main character (visitor is the main character!)
const playerAvatar = createVisitorAvatar({
  jacketColor: MUSEUM_CONFIG.visitorColors[0].hex,
  hairStyle: 'cap',
  outfit: 'blazer',
  hasBag: true,
  isPlayer: true
});
scene.add(playerAvatar.root);

// 12 lively organic museum visitors (roaming photographers, seated bench guests & security guard!)
const visitorsAI = createVisitorsAI(scene);

// Live 6-Cam CCTV Surveillance System covering all 4 rooms
const cctvSystem = createCCTVSystem(scene, renderer, interactables, arch.consoleRadarAnchor);
cctvSystem.setThrottleScale(isLowTierDevice ? 3 : 2);

const audio = createMuseumAudio();

function setEveningMode(isEvening) {
  if (isEvening) {
    scene.background.set(0x14161b);
    scene.fog.color.set(0x14161b);
    scene.environment = eveningEnvRT.texture;
    scene.environmentIntensity = 0.5;
    hemiLight.intensity = 0.28;
    sunKey.intensity = 0.16;
    mainFill.intensity = 5.0;
    treasuresFill.intensity = 6.5;
    wingFill.intensity = 5.0;
    controlFill.intensity = 8.5;
    arch.dayEmissiveRefs.skylightMat.emissiveIntensity = 0.08;
    arch.dayEmissiveRefs.skylightMat.color.set(0x283140);
    arch.dayEmissiveRefs.rayMat.opacity = 0.085;
    wallSpotlights.forEach((s) => { s.intensity = 5.2; });
    spotWashMat.opacity = 0.72;
    photoMaterials.forEach((m) => { m.emissiveIntensity = 0.42; });
    renderer.toneMappingExposure = 1.05;
  } else {
    scene.background.set(0xdfd8cb);
    scene.fog.color.set(0xdfd8cb);
    scene.environment = dayEnvRT.texture;
    scene.environmentIntensity = 0.82;
    hemiLight.intensity = 1.0;
    sunKey.intensity = 0.9;
    mainFill.intensity = 18;
    treasuresFill.intensity = 22;
    wingFill.intensity = 18;
    controlFill.intensity = 13;
    arch.dayEmissiveRefs.skylightMat.emissiveIntensity = 0.95;
    arch.dayEmissiveRefs.skylightMat.color.set(0xfffaf0);
    arch.dayEmissiveRefs.rayMat.opacity = 0.055;
    wallSpotlights.forEach((s) => { s.intensity = 2.6; });
    spotWashMat.opacity = 0.36;
    photoMaterials.forEach((m) => { m.emissiveIntensity = 0.14; });
    renderer.toneMappingExposure = 1.06;
  }
  renderer.shadowMap.needsUpdate = true;
  if (typeof cctvSystem !== 'undefined' && typeof playerAvatar !== 'undefined') {
    cctvSystem.refreshWallTextures(playerAvatar);
  }
}

loadBlenderAsset('./models/friendship_monument.glb', { envMapIntensity: 1.4 }).then((obj) => {
  window.__BLENDER_GLB__ = obj ? 'loaded' : 'procedural-fallback';
});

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
    dynamicDpr = isLowTierDevice ? Math.min(rawDpr, 1.0) : Math.min(rawDpr, 1.5);
    cctvSystem.setThrottleScale(isLowTierDevice ? 3 : 2);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.needsUpdate = true;
  }
  renderer.setPixelRatio(dynamicDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
}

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
  onQualityCycle: () => {
    qualityIndex = (qualityIndex + 1) % QUALITY_MODES.length;
    const label = QUALITY_MODES[qualityIndex];
    applyQualityPreset(label);
    return label;
  }
});

renderer.shadowMap.needsUpdate = true;
cctvSystem.primeAll(playerAvatar);

let resizePending = false;
window.addEventListener('resize', () => { resizePending = true; });
let tabHidden = document.hidden;
document.addEventListener('visibilitychange', () => { tabHidden = document.hidden; if (!tabHidden) clock.getDelta(); });

const clock = new THREE.Clock();
let elapsed = 0, fpsAccum = 0, fpsFrames = 0, lastFps = 60;

window.__MUSEUM_PERF__ = {
  get fps() { return lastFps; },
  get quality() { return QUALITY_MODES[qualityIndex]; },
  get dpr() { return Number(dynamicDpr.toFixed(2)); },
  get visitors() { return visitorsAI.visitors.length + visitorsAI.seated.length + 1; }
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

  fpsAccum += rawDt; fpsFrames += 1;
  if (fpsAccum >= 1.2) {
    lastFps = Math.round(fpsFrames / fpsAccum);
    fpsAccum = 0; fpsFrames = 0;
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

  // Gentle floating dust mote drift
  dustMotes.position.y = Math.sin(elapsed * 0.25) * 0.16;
  dustMotes.position.x = Math.cos(elapsed * 0.18) * 0.12;

  for (const a of animatedArtifacts) {
    if (a.type === 'orbit') {
      a.obj.rotation.y = elapsed * a.speed;
      a.obj.children.forEach((child, idx) => { if (idx > 0) child.rotation.z += dt * (0.22 + idx * 0.08); });
    } else if (a.type === 'spinY') a.obj.rotation.y = elapsed * a.speed;
    else if (a.type === 'spinZ') a.obj.rotation.z = elapsed * a.speed;
    else if (a.type === 'oscillateY') a.obj.rotation.y = a.baseRot + Math.sin(elapsed * a.speed) * 0.32;
    else if (a.type === 'emissivePulse') a.obj.emissiveIntensity = a.base + Math.sin(elapsed * 3.1) * 0.22;
  }

  if (controller.state.z >= 4.0 && controller.state.x <= 22.5) {
    arch.serverLeds.forEach((mat, i) => {
      const on = Math.sin(elapsed * (2.5 + (i % 4) * 1.1) + i) > 0;
      mat.color.setHex(i % 3 === 0 ? (on ? 0xf2a649 : 0x5c3c16) : (on ? 0x45d3b5 : 0x184c42));
    });
  }

  controller.update(dt, elapsed);
  visitorsAI.update(dt, elapsed, { x: controller.state.x, z: controller.state.z });
  const visitorPositions = visitorsAI.getPositions();
  cctvSystem.update(elapsed, controller.state, playerAvatar, visitorPositions);
  renderer.render(scene, camera);
  ui.updateHUD(elapsed, controller.state, visitorPositions);
}

animate();
