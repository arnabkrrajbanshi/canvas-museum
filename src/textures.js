import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// High-craft Herringbone French Oak Parquet (albedo + matched roughness/bump map)
export function createHerringboneParquetTextures(variant = 'light') {
  const S = 512;
  const cA = makeCanvas(S, S);
  const cR = makeCanvas(S, S);
  const aCtx = cA.getContext('2d');
  const rCtx = cR.getContext('2d');
  const rng = mulberry32(variant === 'light' ? 42 : 108);

  const base = variant === 'light' ? [196, 168, 130] : [118, 92, 68];
  aCtx.fillStyle = `rgb(${base[0] - 24},${base[1] - 22},${base[2] - 18})`;
  aCtx.fillRect(0, 0, S, S);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, S, S);

  const plankW = 64;
  const plankL = 192;
  const step = 64;
  for (let row = -2; row < S / step + 3; row++) {
    for (let col = -2; col < S / step + 3; col++) {
      const horiz = (row + col) % 2 === 0;
      const ox = col * step;
      const oy = row * step;
      const tone = (rng() - 0.5) * 26;
      const rr = Math.min(255, Math.max(0, base[0] + tone));
      const gg = Math.min(255, Math.max(0, base[1] + tone * 0.9));
      const bb = Math.min(255, Math.max(0, base[2] + tone * 0.8));

      aCtx.save();
      rCtx.save();
      aCtx.translate(ox, oy);
      rCtx.translate(ox, oy);
      if (horiz) {
        aCtx.rotate(Math.PI / 4);
        rCtx.rotate(Math.PI / 4);
      } else {
        aCtx.rotate(-Math.PI / 4);
        rCtx.rotate(-Math.PI / 4);
      }
      aCtx.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
      aCtx.fillRect(-plankW / 2 + 1.5, -plankL / 2 + 1.5, plankW - 3, plankL - 3);
      const rVal = Math.round(90 + (rng() - 0.5) * 42);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(-plankW / 2 + 1.5, -plankL / 2 + 1.5, plankW - 3, plankL - 3);

      // Subtle wood grain
      aCtx.strokeStyle = `rgba(54,36,20,${0.08 + rng() * 0.06})`;
      aCtx.lineWidth = 1;
      for (let g = 0; g < 5; g++) {
        const gx = -plankW / 2 + 6 + (g / 5) * (plankW - 12);
        aCtx.beginPath();
        aCtx.moveTo(gx, -plankL / 2 + 2);
        aCtx.bezierCurveTo(gx + (rng() - 0.5) * 4, -30, gx + (rng() - 0.5) * 4, 30, gx, plankL / 2 - 2);
        aCtx.stroke();
      }
      aCtx.strokeStyle = 'rgba(42,28,16,0.32)';
      aCtx.lineWidth = 1.5;
      aCtx.strokeRect(-plankW / 2 + 1, -plankL / 2 + 1, plankW - 2, plankL - 2);
      aCtx.restore();
      rCtx.restore();
    }
  }

  const map = new THREE.CanvasTexture(cA);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5.5, 4.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const roughMap = new THREE.CanvasTexture(cR);
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(5.5, 4.5);
  return { map, roughMap };
}

// Italian Calacatta Gold / Carrara veined marble floor & column texture
export function createCalacattaMarbleTexture(repeatX = 4, repeatY = 3.2) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(314);
  ctx.fillStyle = '#ece8df';
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal organic marble veins (soft grey + subtle warm gold hairline!)
  for (let v = 0; v < 26; v++) {
    let x = rng() * 512;
    let y = rng() * 512;
    const gold = v % 6 === 0;
    ctx.strokeStyle = gold
      ? `rgba(186, 154, 92, ${0.14 + rng() * 0.14})`
      : `rgba(116, 118, 124, ${0.09 + rng() * 0.14})`;
    ctx.lineWidth = gold ? 1.2 + rng() * 1.8 : 2 + rng() * 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += 28 + rng() * 34;
      y += (rng() - 0.35) * 48;
      ctx.lineTo(x % 540, y);
    }
    ctx.stroke();
  }

  // Polished marble tile grid seams
  ctx.strokeStyle = 'rgba(130, 122, 110, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 256) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createPlasterWallTexture(tint = '#efe9de', seed = 17) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(seed);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle Venetian limewash mottling using soft radial gradients (no hard circle edges)
  for (let i = 0; i < 240; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rad = 32 + rng() * 88;
    const alpha = 0.012 + rng() * 0.018;
    const isLight = rng() > 0.5;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, isLight ? `rgba(255,250,240,${alpha})` : `rgba(28,26,24,${alpha})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlasterBumpTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = mulberry32(101);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    const v = Math.round(108 + rng() * 44);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(rng() * 256, rng() * 256, 3 + rng() * 14, 3 + rng() * 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createTravertineTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(77);
  ctx.fillStyle = '#dcd2c2';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 95; i++) {
    const y = rng() * 512;
    ctx.fillStyle = rng() > 0.45 ? `rgba(160,145,124,${0.05 + rng() * 0.08})` : `rgba(248,243,234,${0.06 + rng() * 0.08})`;
    ctx.fillRect(0, y, 512, 1 + rng() * 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createControlFloorTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2128';
  ctx.fillRect(0, 0, 512, 512);
  const step = 128;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      ctx.fillStyle = ((x / step + y / step) % 2 === 0) ? '#212933' : '#1d242c';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }
  ctx.strokeStyle = 'rgba(8, 12, 16, 0.78)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Rosetta Stone 3-band inscription texture (Hieroglyphic, Demotic, Ancient Greek)
export function createRosettaStoneTexture() {
  const c = makeCanvas(512, 680);
  const ctx = c.getContext('2d');
  const rng = mulberry32(196);
  ctx.fillStyle = '#2d2f33';
  ctx.fillRect(0, 0, 512, 680);
  for (let i = 0; i < 1600; i++) {
    const shade = 38 + Math.floor(rng() * 28);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    ctx.fillRect(rng() * 512, rng() * 680, 2 + rng() * 8, 2 + rng() * 6);
  }
  // Subtle band dividers
  ctx.strokeStyle = 'rgba(20,21,23,0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(20, 224); ctx.lineTo(492, 224); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 444); ctx.lineTo(492, 444); ctx.stroke();

  // Band 1: Hieroglyphic carved motifs
  ctx.fillStyle = 'rgba(210, 206, 196, 0.52)';
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 15; col++) {
      const gx = 32 + col * 30 + (rng() - 0.5) * 4;
      const gy = 34 + row * 26;
      const kind = Math.floor(rng() * 5);
      if (kind === 0) ctx.fillRect(gx, gy, 14, 4);
      else if (kind === 1) { ctx.beginPath(); ctx.arc(gx + 6, gy + 4, 5, 0, Math.PI * 2); ctx.fill(); }
      else if (kind === 2) ctx.fillRect(gx + 3, gy - 4, 5, 16);
      else if (kind === 3) { ctx.beginPath(); ctx.moveTo(gx, gy + 10); ctx.lineTo(gx + 7, gy - 4); ctx.lineTo(gx + 14, gy + 10); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(210,206,196,0.48)'; ctx.lineWidth = 2; ctx.strokeRect(gx, gy, 13, 10); }
    }
  }
  // Band 2: Demotic cursive strokes
  ctx.strokeStyle = 'rgba(214, 210, 200, 0.45)';
  ctx.lineWidth = 1.8;
  for (let row = 0; row < 10; row++) {
    let x = 28;
    const y = 248 + row * 19;
    while (x < 482) {
      ctx.beginPath();
      ctx.moveTo(x, y + (rng() - 0.5) * 5);
      ctx.quadraticCurveTo(x + 7, y + (rng() - 0.5) * 12, x + 14, y + (rng() - 0.5) * 5);
      ctx.stroke();
      x += 13 + rng() * 6;
    }
  }
  // Band 3: Ancient Greek uncial capitals
  ctx.fillStyle = 'rgba(216, 212, 204, 0.52)';
  ctx.font = '600 13px Georgia, serif';
  const greek = 'ΒΑΣΙΛΕΥΟΝΤΟΣΤΟΥΝΕΟΥΚΑΙΠΑΡΑΛΑΒΟΝΤΟΣΤΗΝΒΑΣΙΛΕΙΑΝΠΡΩΤΟΥΔΕ';
  for (let row = 0; row < 12; row++) {
    const start = (row * 9) % 24;
    ctx.fillText(greek.slice(start, start + 34), 26, 470 + row * 16.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Imperial Ming Dynasty Blue-and-White Porcelain texture
export function createMingPorcelainTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2f4f8';
  ctx.fillRect(0, 0, 512, 512);

  // Decorative cobalt collar & foot bands
  const cobalt = '#1d458a';
  ctx.fillStyle = cobalt;
  ctx.fillRect(0, 12, 512, 10);
  ctx.fillRect(0, 44, 512, 4);
  ctx.fillRect(0, 448, 512, 6);
  ctx.fillRect(0, 470, 512, 14);

  // Lotus petals around base
  ctx.strokeStyle = cobalt;
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const x = i * 32 + 16;
    ctx.beginPath();
    ctx.moveTo(x - 14, 448);
    ctx.quadraticCurveTo(x, 382, x + 14, 448);
    ctx.stroke();
  }

  // Scrolling cobalt peony & cloud motifs across central body
  for (let i = 0; i < 8; i++) {
    const cx = i * 64 + 32;
    const cy = 230 + (i % 2 === 0 ? -38 : 38);
    // Blossom
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#1d458a' : '#3564b3';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 18, cy + Math.sin(a) * 14, 12, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#eef2fa';
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();

    // Flowing vine
    ctx.strokeStyle = '#255099';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 32, 230);
    ctx.bezierCurveTo(cx - 10, 120, cx + 10, 340, cx + 32, 230);
    ctx.stroke();
  }

  // Shoulder ruyi clouds
  for (let i = 0; i < 12; i++) {
    const x = i * 42.6 + 21;
    ctx.beginPath();
    ctx.arc(x, 66, 18, 0, Math.PI, false);
    ctx.fillStyle = i % 2 === 0 ? cobalt : '#2f5ba6';
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Fabergé Coronation Egg diamond-trellis gold & chartreuse enamel texture
export function createFabergeEggTexture() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c49b2d'; // rich imperial amber-gold enamel
  ctx.fillRect(0, 0, 512, 256);
  // Subtle guilloché sunburst wave shimmer
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(255,232,140,0.16)' : 'rgba(130,92,16,0.12)';
    ctx.fillRect(0, y, 512, 3);
  }
  // Diagonal gold lattice bands
  ctx.strokeStyle = '#23201b';
  ctx.lineWidth = 5;
  for (let x = -256; x < 768; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 256, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 256, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  ctx.strokeStyle = '#ffe285';
  ctx.lineWidth = 2.4;
  for (let x = -256; x < 768; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 256, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 256, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(title, subtitle = '', options = {}) {
  const w = options.width || 1024;
  const h = options.height || 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = options.bg || '#1f2329';
  ctx.fillRect(0, 0, w, h);
  if (options.border) {
    ctx.strokeStyle = options.border;
    ctx.lineWidth = options.borderWidth || 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = options.fg || '#f2e4c7';
  ctx.font = options.titleFont || '600 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, w / 2, subtitle ? h * 0.42 : h * 0.52);
  if (subtitle) {
    ctx.fillStyle = options.subFg || '#c9b58d';
    ctx.font = options.subFont || '500 26px "Inter", sans-serif';
    ctx.fillText(subtitle.toUpperCase(), w / 2, h * 0.72);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createHeroDedicationTexture(title, subtitle) {
  const c = makeCanvas(1280, 384);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1280, 384);
  ctx.strokeStyle = '#b4904f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, 74); ctx.lineTo(980, 74); ctx.stroke();
  ctx.fillStyle = '#9a783d';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PERMANENT EXHIBITION · EST. 2020', 640, 50);
  ctx.fillStyle = '#1b1712';
  ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title.toUpperCase(), 640, 192);
  ctx.fillStyle = '#473a29';
  ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(subtitle, 640, 268);
  ctx.strokeStyle = '#b4904f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(450, 318); ctx.lineTo(830, 318); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createPlaqueTexture(title, dateLine) {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#221e19';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#c8a665';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ebd8';
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 256, 66);
  ctx.fillStyle = '#cfa968';
  ctx.font = '500 18px "Inter", sans-serif';
  ctx.fillText(dateLine.toUpperCase(), 256, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, 'rgba(18,14,10,0.46)');
  g.addColorStop(0.55, 'rgba(18,14,10,0.18)');
  g.addColorStop(1, 'rgba(18,14,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createSpotlightWashTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 68, 10, 128, 128, 122);
  g.addColorStop(0, 'rgba(255, 232, 186, 0.6)');
  g.addColorStop(0.45, 'rgba(255, 224, 170, 0.25)');
  g.addColorStop(0.78, 'rgba(255, 214, 152, 0.06)');
  g.addColorStop(1, 'rgba(255, 210, 145, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAOSoftEdgeTexture() {
  const c = makeCanvas(64, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, 'rgba(16,12,8,0.44)');
  g.addColorStop(0.32, 'rgba(16,12,8,0.16)');
  g.addColorStop(1, 'rgba(16,12,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  return new THREE.CanvasTexture(c);
}

// High-craft museum skylight atrium equirectangular IBL map
export function createMuseumEnvTexture(isEvening = false) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  if (isEvening) {
    bg.addColorStop(0.0, '#181c24');
    bg.addColorStop(0.46, '#2d241b');
    bg.addColorStop(0.56, '#1b1713');
    bg.addColorStop(1.0, '#0d0b09');
  } else {
    bg.addColorStop(0.0, '#fff9ec');
    bg.addColorStop(0.28, '#ebe2d4');
    bg.addColorStop(0.54, '#cbbba4');
    bg.addColorStop(1.0, '#6c5a44');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = isEvening ? 'rgba(255, 206, 132, 0.52)' : 'rgba(255, 252, 240, 0.98)';
  ctx.fillRect(60, 14, 148, 46);
  ctx.fillRect(300, 14, 148, 46);
  const glints = isEvening ? 14 : 9;
  for (let i = 0; i < glints; i++) {
    const gx = (i / glints) * 512 + 16;
    const gr = ctx.createRadialGradient(gx, 96, 2, gx, 96, isEvening ? 26 : 18);
    gr.addColorStop(0, isEvening ? 'rgba(255, 214, 142, 0.96)' : 'rgba(255, 242, 208, 0.78)');
    gr.addColorStop(1, 'rgba(255, 210, 140, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(gx - 28, 68, 56, 56);
  }
  ctx.fillStyle = isEvening ? 'rgba(84, 214, 198, 0.38)' : 'rgba(130, 198, 202, 0.24)';
  ctx.fillRect(216, 118, 80, 28);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
