import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Seeded pseudo-random so textures look consistent and authentic
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createOakFloorTexture(variant = 'light') {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(variant === 'light' ? 42 : 99);

  const base = variant === 'light' ? [204, 181, 148] : [132, 108, 84];
  ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const px = col * 256 + offset;
      const py = r * rowH;
      const tone = (rng() - 0.5) * 20;
      const rr = Math.min(255, Math.max(0, base[0] + tone));
      const gg = Math.min(255, Math.max(0, base[1] + tone * 0.9));
      const bb = Math.min(255, Math.max(0, base[2] + tone * 0.8));
      ctx.fillStyle = `rgb(${rr|0},${gg|0},${bb|0})`;
      ctx.fillRect(px + 1, py + 1, 254, rowH - 2);

      // Subtle wood grain lines
      ctx.strokeStyle = `rgba(60, 42, 24, ${0.06 + rng() * 0.05})`;
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const gy = py + 4 + (g / 6) * (rowH - 8) + (rng() - 0.5) * 4;
        ctx.moveTo(px, gy);
        ctx.bezierCurveTo(px + 80, gy + (rng() - 0.5) * 6, px + 170, gy + (rng() - 0.5) * 6, px + 256, gy);
        ctx.stroke();
      }
    }
    // Plank seam
    ctx.strokeStyle = 'rgba(55, 38, 22, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, r * rowH);
    ctx.lineTo(512, r * rowH);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createPlasterWallTexture(tint = '#efe9de') {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(17);

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural plaster mottling
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rad = 12 + rng() * 48;
    const alpha = 0.014 + rng() * 0.018;
    ctx.fillStyle = rng() > 0.5 ? `rgba(255,252,245,${alpha})` : `rgba(115,102,86,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine mineral grain
  for (let i = 0; i < 3000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(60,50,40,0.03)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTravertineTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(77);

  ctx.fillStyle = '#ddd4c5';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 85; i++) {
    const y = rng() * 512;
    const h = 1 + rng() * 8;
    const a = 0.05 + rng() * 0.09;
    ctx.fillStyle = rng() > 0.45 ? `rgba(166,152,130,${a})` : `rgba(248,243,234,${a})`;
    ctx.fillRect(0, y, 512, h);
  }
  for (let i = 0; i < 500; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.fillStyle = 'rgba(110,96,78,0.06)';
    ctx.fillRect(x, y, 4 + rng() * 14, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createControlFloorTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#20262e';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = ((x / step + y / step) % 2 === 0) ? '#252c35' : '#212830';
      ctx.fillStyle = shade;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }
  ctx.strokeStyle = 'rgba(12, 16, 20, 0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2.5);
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
  ctx.font = options.titleFont || '600 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, w / 2, subtitle ? h * 0.42 : h * 0.52);

  if (subtitle) {
    ctx.fillStyle = options.subFg || '#c9b58d';
    ctx.font = options.subFont || '500 28px "Inter", sans-serif';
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

  // Subtle brass ornament line
  ctx.strokeStyle = '#b4904f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(320, 74); ctx.lineTo(960, 74);
  ctx.stroke();

  ctx.fillStyle = '#a07e43';
  ctx.font = '500 24px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PERMANENT EXHIBITION', 640, 52);

  ctx.fillStyle = '#1b1712';
  ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title.toUpperCase(), 640, 190);

  ctx.fillStyle = '#473a29';
  ctx.font = 'italic 600 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(subtitle, 640, 268);

  ctx.strokeStyle = '#b4904f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(470, 318); ctx.lineTo(810, 318);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createPlaqueTexture(title, dateLine) {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#26221c';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#c29f61';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ebd8';
  ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 256, 66);

  ctx.fillStyle = '#c9a86c';
  ctx.font = '500 20px "Inter", sans-serif';
  ctx.fillText(dateLine.toUpperCase(), 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, 'rgba(20,16,12,0.42)');
  g.addColorStop(0.55, 'rgba(20,16,12,0.16)');
  g.addColorStop(1, 'rgba(20,16,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createSpotlightWashTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  // Soft warm downward museum spotlight pool washing the wall around a painting
  const g = ctx.createRadialGradient(128, 72, 10, 128, 128, 122);
  g.addColorStop(0, 'rgba(255, 232, 186, 0.58)');
  g.addColorStop(0.42, 'rgba(255, 224, 170, 0.24)');
  g.addColorStop(0.75, 'rgba(255, 214, 152, 0.06)');
  g.addColorStop(1, 'rgba(255, 210, 145, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// PBR roughness/bump map matching the oak plank layout so specular skylight sheen dances realistically along grain & seams
export function createOakRoughnessTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = mulberry32(42);
  ctx.fillStyle = '#6e6e6e'; // ~0.43 roughness base
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const px = col * 256 + offset;
      const py = r * rowH;
      const val = Math.round(92 + (rng() - 0.5) * 44);
      ctx.fillStyle = `rgb(${val},${val},${val})`;
      ctx.fillRect(px + 1, py + 1, 254, rowH - 2);
      ctx.strokeStyle = 'rgba(210,210,210,0.22)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 5; g++) {
        const gy = py + 5 + (g / 5) * (rowH - 10);
        ctx.beginPath();
        ctx.moveTo(px, gy);
        ctx.lineTo(px + 256, gy + (rng() - 0.5) * 3);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#dcdcdc'; // matte plank seam groove
    ctx.fillRect(0, r * rowH, 512, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  return tex;
}

export function createPlasterBumpTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = mulberry32(101);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const v = Math.round(108 + rng() * 44);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(rng() * 256, rng() * 256, 3 + rng() * 14, 3 + rng() * 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

// Soft raytraced-style Ambient Occlusion gradient strip for wall-floor & wall-ceiling corners
export function createAOSoftEdgeTexture() {
  const c = makeCanvas(64, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, 'rgba(18,14,10,0.42)');
  g.addColorStop(0.32, 'rgba(18,14,10,0.16)');
  g.addColorStop(1, 'rgba(18,14,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  return new THREE.CanvasTexture(c);
}

// Procedural HDR-style equirectangular museum skylight environment map for crisp IBL reflections on brass, glass & floors
export function createMuseumEnvTexture(isEvening = false) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  if (isEvening) {
    bg.addColorStop(0.0, '#1a1e26');
    bg.addColorStop(0.45, '#2b241d');
    bg.addColorStop(0.55, '#1e1a16');
    bg.addColorStop(1.0, '#0f0d0b');
  } else {
    bg.addColorStop(0.0, '#fff7e6');
    bg.addColorStop(0.28, '#e8dfd0');
    bg.addColorStop(0.52, '#c8b8a2');
    bg.addColorStop(1.0, '#6e5c45');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Overhead warm skylight softbox panels (drive authentic glossy reflections on brass & oak!)
  ctx.fillStyle = isEvening ? 'rgba(255, 206, 132, 0.55)' : 'rgba(255, 250, 236, 0.96)';
  ctx.fillRect(72, 16, 136, 44);
  ctx.fillRect(304, 16, 136, 44);

  // Gallery track spotlight glints along horizon band
  const glintCount = isEvening ? 12 : 8;
  for (let i = 0; i < glintCount; i++) {
    const gx = (i / glintCount) * 512 + 16;
    const gr = ctx.createRadialGradient(gx, 96, 2, gx, 96, isEvening ? 24 : 18);
    gr.addColorStop(0, isEvening ? 'rgba(255, 212, 138, 0.95)' : 'rgba(255, 240, 204, 0.72)');
    gr.addColorStop(1, 'rgba(255, 210, 140, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(gx - 28, 68, 56, 56);
  }

  // Subtle cool-teal reflection strip mimicking the Control Room glass partition
  ctx.fillStyle = isEvening ? 'rgba(84, 212, 198, 0.36)' : 'rgba(130, 196, 198, 0.24)';
  ctx.fillRect(216, 118, 80, 26);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
