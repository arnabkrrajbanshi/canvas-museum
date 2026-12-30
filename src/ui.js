import { MUSEUM_CONFIG } from './config.js';
import { PHOTOS } from './photosData.js';
import { ROOMS, getRoomAt } from './museumLayout.js';
import { RAYTRACED_RENDERS } from './blenderAssets.js';

export function createMuseumUI({
  controller,
  playerAvatar,
  cctvSystem,
  audio,
  onLightingToggle,
  onQualityCycle
}) {
  // Elements
  const arrivalOverlay = document.getElementById('arrival-overlay');
  const enterBtn = document.getElementById('enter-museum-btn');
  const nameInput = document.getElementById('visitor-name-input');
  const swatchesEl = document.getElementById('color-swatches');

  const hudTop = document.getElementById('hud-top');
  const hudBottomLeft = document.getElementById('hud-bottom-left');
  const minimapWrap = document.getElementById('minimap-wrap');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const minimapToggleBtn = document.getElementById('minimap-toggle-btn');
  const visitorCountBadge = document.getElementById('visitor-count-badge');
  const crosshair = document.getElementById('crosshair');

  const roomNameEl = document.getElementById('room-name');
  const roomSubEl = document.getElementById('room-sub');
  const navButtons = Array.from(document.querySelectorAll('.room-nav .hud-pill'));
  const povToggleBtn = document.getElementById('pov-toggle-btn');
  const povLabel = document.getElementById('pov-label');
  const cctvOpenBtn = document.getElementById('cctv-open-btn');
  const qualityToggleBtn = document.getElementById('quality-toggle-btn');
  const qualityLabel = document.getElementById('quality-label');
  const lightToggleBtn = document.getElementById('light-toggle-btn');
  const lightIcon = document.getElementById('light-icon');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioIcon = document.getElementById('audio-icon');
  const lockPointerBtn = document.getElementById('lock-pointer-btn');

  const interactPrompt = document.getElementById('interact-prompt');
  const interactLabel = document.getElementById('interact-label');

  // Modals
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxKicker = document.getElementById('lightbox-kicker');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxCounter = document.getElementById('lightbox-counter');

  const plaqueModal = document.getElementById('plaque-modal');
  const plaqueClose = document.getElementById('plaque-close');
  const plaqueKicker = document.getElementById('plaque-kicker');
  const plaqueTitle = document.getElementById('plaque-title');
  const plaqueBody = document.getElementById('plaque-body');
  const plaqueFoot = document.getElementById('plaque-foot');

  const cctvModal = document.getElementById('cctv-modal');
  const cctvClose = document.getElementById('cctv-close');
  const cctvDeckCanvas = document.getElementById('cctv-deck-canvas');
  const cctvCamTabs = Array.from(document.querySelectorAll('#cctv-cam-tabs .cam-tab'));
  const cctvModeBtns = Array.from(document.querySelectorAll('.cctv-modes .mode-btn'));
  const ptzPanel = document.getElementById('cctv-ptz-panel');
  const ptzCamLabel = document.getElementById('ptz-cam-label');
  const ptzCamDesc = document.getElementById('ptz-cam-desc');
  const ptzZoomRange = document.getElementById('ptz-zoom-range');
  const ptzZoomVal = document.getElementById('ptz-zoom-val');
  const ptzBackBtn = document.getElementById('ptz-back-btn');
  const statMain = document.getElementById('stat-main');
  const statTreasures = document.getElementById('stat-treasures');
  const statWing = document.getElementById('stat-wing');
  const statControl = document.getElementById('stat-control');
  const cctvClock = document.getElementById('cctv-clock');

  // Touch joystick
  const touchControls = document.getElementById('touch-controls');
  const joystickZone = document.getElementById('joystick-zone');
  const joystickKnob = document.getElementById('joystick-knob');

  let activePhotoIndex = 0;
  let activeDeckCam = 'grid';
  let minimapCollapsed = false;
  let isEvening = false;
  let visitorName = 'Visitor';

  // Populate jacket color swatches
  MUSEUM_CONFIG.visitorColors.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch' + (idx === 0 ? ' active' : '');
    btn.style.background = c.hex;
    btn.title = c.name;
    btn.setAttribute('aria-label', c.name);
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', idx === 0 ? 'true' : 'false');
    btn.addEventListener('click', () => {
      swatchesEl.querySelectorAll('.swatch').forEach((s) => {
        s.classList.remove('active');
        s.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      playerAvatar.setJacketColor(c.hex);
    });
    swatchesEl.appendChild(btn);
  });

  // Enter museum
  function enterMuseum() {
    visitorName = (nameInput.value || '').trim() || 'Visitor';
    arrivalOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottomLeft.classList.remove('hidden');
    minimapWrap.classList.remove('hidden');
    controller.state.enabled = true;
    updatePovUI(controller.state.pov);
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      touchControls.classList.remove('hidden');
    }
  }
  enterBtn.addEventListener('click', enterMuseum);
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') enterMuseum();
  });

  // Room jump navigation
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.room;
      controller.teleportToRoom(target);
      audio.playClick();
    });
  });

  // POV toggle
  function updatePovUI(pov) {
    povLabel.textContent = pov === 'first' ? '1st Person' : '3rd Person';
    crosshair.classList.toggle('visible', pov === 'first' && controller.state.enabled && !controller.state.paused);
  }
  povToggleBtn.addEventListener('click', () => {
    controller.togglePov();
    audio.playClick();
  });

  // Pointer lock button
  lockPointerBtn.addEventListener('click', () => {
    controller.requestPointerLock();
  });

  // Lighting mode toggle
  lightToggleBtn.addEventListener('click', () => {
    isEvening = !isEvening;
    onLightingToggle?.(isEvening);
    lightIcon.innerHTML = isEvening
      ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l1.41 1.41M19.07 4.93l1.41 1.41"/>';
    audio.playClick();
  });

  // Audio toggle
  audioToggleBtn.addEventListener('click', () => {
    const on = audio.toggle();
    audioToggleBtn.classList.toggle('active', on);
    audioIcon.innerHTML = on
      ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'
      : '<path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  });

  // Minimap collapse toggle
  minimapToggleBtn.addEventListener('click', () => {
    minimapCollapsed = !minimapCollapsed;
    minimapCanvas.style.display = minimapCollapsed ? 'none' : 'block';
    minimapToggleBtn.textContent = minimapCollapsed ? '+' : '−';
  });

  // ======================== MODALS ========================
  function pauseWorld(flag) {
    controller.state.paused = flag;
    if (flag && document.pointerLockElement) document.exitPointerLock?.();
    crosshair.classList.toggle('visible', !flag && controller.state.pov === 'first' && controller.state.enabled);
  }

  const rendersModal = document.getElementById('renders-modal');
  const rendersOpenBtn = document.getElementById('renders-open-btn');
  const arrivalRendersBtn = document.getElementById('arrival-renders-btn');
  const rendersClose = document.getElementById('renders-close');
  const rendersTitle = document.getElementById('renders-title');
  const rendersTabs = document.getElementById('renders-tabs');
  const rendersImg = document.getElementById('renders-img');
  const rendersNotes = document.getElementById('renders-notes');
  const rendersDownload = document.getElementById('renders-download');
  const rendersCompareToggle = document.getElementById('renders-compare-toggle');
  const rendersCompareLayer = document.getElementById('renders-compare-layer');
  const rendersCompareImg = document.getElementById('renders-compare-img');
  const rendersCompareHandle = document.getElementById('renders-compare-handle');
  const rendersCompareSlider = document.getElementById('renders-compare-slider');

  let compareActive = false;
  let activeRenderId = 'main_hall_day';

  function updateComparePos(val) {
    const pct = Math.max(0, Math.min(100, Number(val)));
    rendersCompareLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    rendersCompareHandle.style.left = `${pct}%`;
  }

  function setCompareMode(on) {
    compareActive = Boolean(on);
    rendersCompareLayer.classList.toggle('hidden', !compareActive);
    rendersCompareHandle.classList.toggle('hidden', !compareActive);
    rendersCompareSlider.classList.toggle('hidden', !compareActive);
    rendersCompareToggle.textContent = compareActive ? 'Single View' : 'Compare Day / Evening';
    if (compareActive) updateComparePos(rendersCompareSlider.value);
  }

  function selectRender(id) {
    const item = RAYTRACED_RENDERS.find((r) => r.id === id) || RAYTRACED_RENDERS[0];
    activeRenderId = item.id;
    rendersTitle.textContent = item.title;
    rendersImg.src = item.src;
    rendersImg.alt = item.title;
    rendersNotes.textContent = item.notes;
    rendersDownload.href = item.src;
    rendersDownload.download = `subhajit-museum-${item.id}.jpg`;

    const isMainDay = item.id === 'main_hall_day';
    rendersCompareToggle.classList.toggle('hidden', !isMainDay);
    if (isMainDay) {
      rendersCompareImg.src = './renders/main_hall_evening.jpg';
    } else {
      setCompareMode(false);
    }

    rendersTabs?.querySelectorAll('.render-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.renderId === item.id);
    });
  }

  if (rendersTabs) {
    RAYTRACED_RENDERS.forEach((r) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'render-tab';
      btn.dataset.renderId = r.id;
      btn.textContent = r.id === 'main_hall_day' ? 'Main · Day'
        : r.id === 'main_hall_evening' ? 'Main · Evening'
        : r.id === 'world_treasures' ? 'World Treasures'
        : r.id === 'memory_wing' ? 'Memory Wing'
        : 'Control Room';
      btn.addEventListener('click', () => {
        selectRender(r.id);
        audio.playClick();
      });
      rendersTabs.appendChild(btn);
    });
  }

  function openRenders(id = 'main_hall_day') {
    lightboxModal.classList.add('hidden');
    plaqueModal.classList.add('hidden');
    cctvModal.classList.add('hidden');
    cctvSystem.setDeckState(false, 'grid');
    rendersModal?.classList.remove('hidden');
    selectRender(id);
    pauseWorld(true);
    audio.playClick();
  }

  rendersOpenBtn?.addEventListener('click', () => openRenders(activeRenderId));
  arrivalRendersBtn?.addEventListener('click', () => openRenders('main_hall_day'));
  rendersClose?.addEventListener('click', closeAllModals);
  rendersModal?.addEventListener('click', (e) => {
    if (e.target === rendersModal) closeAllModals();
  });
  rendersCompareToggle?.addEventListener('click', () => {
    setCompareMode(!compareActive);
    audio.playClick();
  });
  rendersCompareSlider?.addEventListener('input', (e) => updateComparePos(e.target.value));

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'KeyR' && !e.repeat) {
      if (rendersModal?.classList.contains('hidden')) openRenders(activeRenderId);
      else closeAllModals();
    }
  });

  function closeAllModals() {
    lightboxModal.classList.add('hidden');
    plaqueModal.classList.add('hidden');
    cctvModal.classList.add('hidden');
    rendersModal?.classList.add('hidden');
    cctvSystem.setDeckState(false, 'grid');
    pauseWorld(false);
  }

  function openPhoto(idx) {
    activePhotoIndex = ((idx % PHOTOS.length) + PHOTOS.length) % PHOTOS.length;
    const p = PHOTOS[activePhotoIndex];
    lightboxImg.src = p.file;
    lightboxImg.alt = p.title;
    lightboxKicker.textContent = `${p.roomLabel} · ${p.date}`;
    lightboxTitle.textContent = p.title;
    lightboxDesc.textContent = p.description;
    lightboxCounter.textContent = `${activePhotoIndex + 1} / ${PHOTOS.length}`;
    plaqueModal.classList.add('hidden');
    cctvModal.classList.add('hidden');
    lightboxModal.classList.remove('hidden');
    pauseWorld(true);
    audio.playClick();
  }

  lightboxClose.addEventListener('click', closeAllModals);
  lightboxPrev.addEventListener('click', () => openPhoto(activePhotoIndex - 1));
  lightboxNext.addEventListener('click', () => openPhoto(activePhotoIndex + 1));
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeAllModals();
  });

  function openPlaque(info) {
    plaqueKicker.textContent = info.kicker || 'Permanent Collection';
    plaqueTitle.textContent = info.title;
    plaqueBody.textContent = info.body;
    plaqueFoot.textContent = info.foot || '';
    lightboxModal.classList.add('hidden');
    cctvModal.classList.add('hidden');
    plaqueModal.classList.remove('hidden');
    pauseWorld(true);
    audio.playClick();
  }
  plaqueClose.addEventListener('click', closeAllModals);
  plaqueModal.addEventListener('click', (e) => {
    if (e.target === plaqueModal) closeAllModals();
  });

  // CCTV Deck
  function selectDeckCam(cam) {
    activeDeckCam = cam;
    cctvSystem.setDeckState(true, cam);
    cctvCamTabs.forEach((b) => {
      b.classList.toggle('active', b.dataset.cam === String(cam));
    });
    if (cam === 'grid') {
      ptzPanel.classList.add('hidden');
    } else {
      const f = cctvSystem.feeds[cam];
      ptzCamLabel.textContent = f.def.id;
      ptzCamDesc.textContent = f.def.label;
      ptzZoomRange.value = f.zoom.toFixed(1);
      ptzZoomVal.textContent = `${f.zoom.toFixed(1)}×`;
      ptzPanel.classList.remove('hidden');
    }
    audio.playClick();
  }

  function openCCTV(cam = 'grid') {
    lightboxModal.classList.add('hidden');
    plaqueModal.classList.add('hidden');
    cctvModal.classList.remove('hidden');
    pauseWorld(true);
    selectDeckCam(cam);
  }

  cctvOpenBtn.addEventListener('click', () => openCCTV('grid'));
  cctvClose.addEventListener('click', closeAllModals);
  cctvModal.addEventListener('click', (e) => {
    if (e.target === cctvModal) closeAllModals();
  });
  cctvCamTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.cam === 'grid' ? 'grid' : Number(btn.dataset.cam);
      selectDeckCam(v);
    });
  });
  cctvModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cctvModeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      cctvSystem.setMode(btn.dataset.mode);
      audio.playClick();
    });
  });
  document.querySelectorAll('[data-ptz]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (activeDeckCam === 'grid') return;
      const res = cctvSystem.adjustPTZ(activeDeckCam, btn.dataset.ptz);
      if (res) {
        ptzZoomRange.value = res.zoom.toFixed(1);
        ptzZoomVal.textContent = `${res.zoom.toFixed(1)}×`;
      }
      audio.playClick();
    });
  });
  ptzZoomRange.addEventListener('input', () => {
    if (activeDeckCam === 'grid') return;
    const z = Number(ptzZoomRange.value);
    cctvSystem.adjustPTZ(activeDeckCam, 'zoom', z);
    ptzZoomVal.textContent = `${z.toFixed(1)}×`;
  });
  ptzBackBtn.addEventListener('click', () => selectDeckCam('grid'));
  cctvDeckCanvas.addEventListener('click', (e) => {
    if (activeDeckCam !== 'grid') return;
    const rect = cctvDeckCanvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const hit = cctvSystem.getDeckCamAt(nx, ny);
    if (hit !== null) selectDeckCam(hit);
  });

  // Keyboard shortcuts for modals & CCTV deck
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Escape') {
      closeAllModals();
      return;
    }
    if (!lightboxModal.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') openPhoto(activePhotoIndex - 1);
      if (e.key === 'ArrowRight') openPhoto(activePhotoIndex + 1);
      return;
    }
    if (controller.state.enabled && e.code === 'KeyC' && !e.repeat) {
      if (cctvModal.classList.contains('hidden')) openCCTV('grid');
      else closeAllModals();
    }
    if (!cctvModal.classList.contains('hidden') && e.key >= '1' && e.key <= '6') {
      selectDeckCam(Number(e.key) - 1);
    }
  });

  // Touch Virtual Joystick
  let joyId = null;
  let joyCenter = { x: 0, y: 0 };
  joystickZone.addEventListener('pointerdown', (e) => {
    joyId = e.pointerId;
    const rect = joystickZone.getBoundingClientRect();
    joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    joystickZone.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joystickZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyId) return;
    updateJoy(e.clientX, e.clientY);
  });
  joystickZone.addEventListener('pointerup', (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null;
    joystickKnob.style.transform = 'translate(0, 0)';
    controller.setJoystickVector(0, 0);
  });
  function updateJoy(cx, cy) {
    const maxR = 38;
    let dx = cx - joyCenter.x;
    let dy = cy - joyCenter.y;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    controller.setJoystickVector(dx / maxR, dy / maxR);
  }

  function handleInteract(info) {
    if (!info) return;
    if (info.type === 'photo') openPhoto(info.photoIndex);
    else if (info.type === 'cctv') openCCTV(info.camIndex ?? 'grid');
    else openPlaque(info);
  }

  function handleHoverChange(info) {
    if (!info) {
      interactPrompt.classList.add('hidden');
      return;
    }
    let text = 'Inspect exhibit';
    if (info.type === 'photo') text = `View "${info.photo.title}"`;
    else if (info.type === 'dedication') text = 'Read dedication for Subhajit';
    else if (info.type === 'cctv') text = info.label || 'Open Live CCTV Deck';
    else text = `Inspect "${info.title}"`;
    interactLabel.textContent = text;
    interactPrompt.classList.remove('hidden');
  }

  // Minimap & room indicator updater
  const mmCtx = minimapCanvas.getContext('2d');
  let lastMinimapTime = -1;
  let lastClockStr = '';
  let lastTotal = -1;

  if (qualityToggleBtn) {
    qualityToggleBtn.addEventListener('click', () => {
      const label = onQualityCycle?.();
      if (label) qualityLabel.textContent = label;
      audio.playClick();
    });
  }

  function updateHUD(elapsed, playerState, visitors) {
    const curRoom = getRoomAt(playerState.x, playerState.z);
    if (roomNameEl.textContent !== curRoom.name) {
      roomNameEl.textContent = curRoom.name;
      roomSubEl.textContent = curRoom.sub;
      navButtons.forEach((b) => b.classList.toggle('active', b.dataset.room === curRoom.id));
    }

    const total = visitors.length + 1;
    if (total !== lastTotal) {
      lastTotal = total;
      visitorCountBadge.textContent = `${total} in museum`;
    }

    if (!cctvModal.classList.contains('hidden')) {
      const nowStr = new Date().toLocaleTimeString('en-GB', { hour12: false });
      if (nowStr !== lastClockStr) {
        lastClockStr = nowStr;
        const counts = { main: 0, treasures: 0, wing: 0, control: 0 };
        counts[curRoom.id] = (counts[curRoom.id] || 0) + 1;
        for (const v of visitors) counts[v.room] = (counts[v.room] || 0) + 1;
        statMain.textContent = counts.main;
        if (statTreasures) statTreasures.textContent = counts.treasures;
        statWing.textContent = counts.wing;
        statControl.textContent = counts.control;
        cctvClock.textContent = nowStr;
      }
      cctvSystem.drawDeck(cctvDeckCanvas, elapsed);
    }

    // Minimap drawing throttled to ~12Hz for smooth mobile CPU usage
    if (!minimapCollapsed && !minimapWrap.classList.contains('hidden') && (elapsed - lastMinimapTime >= 0.08)) {
      lastMinimapTime = elapsed;
      const W = minimapCanvas.width;
      const H = minimapCanvas.height;
      mmCtx.clearRect(0, 0, W, H);
      mmCtx.fillStyle = 'rgba(20, 22, 25, 0.72)';
      mmCtx.fillRect(0, 0, W, H);

      const mapX = (x) => ((x + 11.5) / 63.0) * (W - 18) + 9;
      const mapZ = (z) => ((z + 9.2) / 28.0) * (H - 18) + 9;

      const drawRoom = (r, isCur, label) => {
        const rx = mapX(r.minX);
        const ry = mapZ(r.minZ);
        const rw = mapX(r.maxX) - rx;
        const rh = mapZ(r.maxZ) - ry;
        mmCtx.fillStyle = isCur ? 'rgba(201, 163, 95, 0.22)' : 'rgba(240, 232, 218, 0.08)';
        mmCtx.fillRect(rx, ry, rw, rh);
        mmCtx.strokeStyle = isCur ? '#d6b26f' : 'rgba(240, 232, 218, 0.35)';
        mmCtx.lineWidth = isCur ? 1.6 : 1;
        mmCtx.strokeRect(rx, ry, rw, rh);
        mmCtx.fillStyle = isCur ? '#f4e8ce' : 'rgba(240, 232, 218, 0.52)';
        mmCtx.font = '500 7.5px "Inter", sans-serif';
        mmCtx.fillText(label, rx + 3, ry + 10);
      };

      drawRoom(ROOMS.main, curRoom.id === 'main', 'MAIN');
      drawRoom(ROOMS.treasures, curRoom.id === 'treasures', 'WORLD');
      drawRoom(ROOMS.wing, curRoom.id === 'wing', 'MEM');
      drawRoom(ROOMS.control, curRoom.id === 'control', 'CCTV');

      // Visitors
      mmCtx.fillStyle = 'rgba(130, 214, 200, 0.88)';
      for (const v of visitors) {
        mmCtx.beginPath();
        mmCtx.arc(mapX(v.x), mapZ(v.z), 2.3, 0, Math.PI * 2);
        mmCtx.fill();
      }

      // Player triangle heading indicator
      const px = mapX(playerState.x);
      const pz = mapZ(playerState.z);
      mmCtx.save();
      mmCtx.translate(px, pz);
      mmCtx.rotate(-playerState.yaw);
      mmCtx.fillStyle = '#e8b454';
      mmCtx.beginPath();
      mmCtx.moveTo(0, -5.5);
      mmCtx.lineTo(3.8, 4);
      mmCtx.lineTo(-3.8, 4);
      mmCtx.closePath();
      mmCtx.fill();
      mmCtx.restore();
    }
  }

  return {
    handleInteract,
    handleHoverChange,
    updatePovUI,
    updateHUD,
    openCCTV,
    openPhoto,
    closeAllModals,
    getVisitorName: () => visitorName
  };
}
