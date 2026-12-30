import { VISITOR_WAYPOINTS, resolveMovement, getRoomAt } from './museumLayout.js';
import { createVisitorAvatar } from './avatars.js';

// 10 roaming visitors (including photographers & a museum security guard!) + 2 seated guests hanging out on benches = 12 lively people!
const ROAMING_PRESETS = [
  { name: 'Riya', jacketColor: '#8d4c48', hairStyle: 'bun', outfit: 'coat', hasScarf: true, hasBag: true, skinColor: '#c7936e', start: 'm_west_1' },
  { name: 'Kabir', jacketColor: '#2e4e6e', hairStyle: 'cap', outfit: 'casual', hasCamera: true, skinColor: '#b9825c', start: 'm_north_w' },
  { name: 'Ananya', jacketColor: '#48634f', hairStyle: 'wave', outfit: 'blazer', hasBag: true, skinColor: '#d09b75', start: 'm_north_e' },
  { name: 'Guard Sen', isGuard: true, outfit: 'blazer', skinColor: '#b6835e', start: 't_tut_w' },
  { name: 'Meera', jacketColor: '#9c7242', hairStyle: 'bun', outfit: 'coat', hasScarf: true, skinColor: '#cf9b76', start: 't_tut_e' },
  { name: 'Arjun', jacketColor: '#363c47', hairStyle: 'short', outfit: 'blazer', hasCamera: true, skinColor: '#c18c67', start: 't_rosetta' },
  { name: 'Priya', jacketColor: '#6f4b52', hairStyle: 'wave', outfit: 'coat', hasBag: true, skinColor: '#d19e7a', start: 't_ashoka' },
  { name: 'Dev', jacketColor: '#3b5752', hairStyle: 'cap', outfit: 'casual', hasBag: true, skinColor: '#b57e58', start: 't_ming' },
  { name: 'Sanya', jacketColor: '#b08448', hairStyle: 'bun', outfit: 'blazer', skinColor: '#ce9c78', start: 'w_north_1' },
  { name: 'Vikram', jacketColor: '#445869', hairStyle: 'short', outfit: 'coat', hasCamera: true, skinColor: '#be8963', start: 'w_globe_w' }
];

// Seated visitors relaxing & chatting on museum benches
const SEATED_GUESTS = [
  { name: 'Nisha', x: -2.45, z: 1.25, yaw: Math.PI, jacketColor: '#7a3134', hairStyle: 'wave', outfit: 'coat', skinColor: '#cfa07b' },
  { name: 'Aarav', x: 20.3, z: 3.6, yaw: 0, jacketColor: '#2d455c', hairStyle: 'short', outfit: 'blazer', skinColor: '#bc8863' }
];

const byId = (id) => VISITOR_WAYPOINTS.find((w) => w.id === id);

export function createVisitorsAI(scene) {
  const visitors = [];
  const seated = [];

  ROAMING_PRESETS.forEach((preset, idx) => {
    const avatar = createVisitorAvatar({ ...preset, isPlayer: false });
    const startWp = byId(preset.start) || VISITOR_WAYPOINTS[0];
    avatar.root.position.set(startWp.x, 0, startWp.z);
    scene.add(avatar.root);

    visitors.push({
      id: idx,
      name: preset.name,
      isGuard: Boolean(preset.isGuard),
      hasCamera: Boolean(preset.hasCamera),
      avatar,
      x: startWp.x,
      z: startWp.z,
      yaw: 0,
      speed: preset.isGuard ? 0.92 : (1.05 + (idx % 3) * 0.16),
      state: 'admiring',
      pose: preset.hasCamera ? 'photo' : 'idle',
      timer: 2.0 + idx * 0.65,
      currentWp: startWp,
      queue: [],
      lookAt: startWp.lookAt
    });
  });

  // Add seated guests hanging out on museum benches
  SEATED_GUESTS.forEach((g) => {
    const avatar = createVisitorAvatar({ ...g, isSeated: true, isPlayer: false });
    avatar.root.position.set(g.x, 0, g.z);
    avatar.root.rotation.y = g.yaw;
    scene.add(avatar.root);
    seated.push({ ...g, avatar });
  });

  function pickNextPath(v) {
    const candidates = VISITOR_WAYPOINTS.filter((w) => {
      if (!w.admire || w.id === v.currentWp?.id) return false;
      // Guard patrols mainly between Main Hall & World Treasures Hall
      if (v.isGuard && w.room === 'wing') return false;
      return true;
    });
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const fromRoom = getRoomAt(v.x, v.z).id;
    const toRoom = target.room;

    const path = [];
    if (fromRoom === 'main' && toRoom === 'treasures') {
      path.push(byId('m_hub_e'), byId('arch_1'), byId('t_hub_w'));
    } else if (fromRoom === 'main' && toRoom === 'wing') {
      path.push(byId('m_hub_e'), byId('arch_1'), byId('t_hub_w'), byId('t_hub_e'), byId('arch_2'), byId('w_hub_w'));
    } else if (fromRoom === 'treasures' && toRoom === 'main') {
      path.push(byId('t_hub_w'), byId('arch_1'), byId('m_hub_e'));
    } else if (fromRoom === 'treasures' && toRoom === 'wing') {
      path.push(byId('t_hub_e'), byId('arch_2'), byId('w_hub_w'));
    } else if (fromRoom === 'wing' && toRoom === 'treasures') {
      path.push(byId('w_hub_w'), byId('arch_2'), byId('t_hub_e'));
    } else if (fromRoom === 'wing' && toRoom === 'main') {
      path.push(byId('w_hub_w'), byId('arch_2'), byId('t_hub_e'), byId('t_hub_w'), byId('arch_1'), byId('m_hub_e'));
    }
    path.push(target);
    v.queue = path;
    v.state = 'walking';
    v.pose = 'idle';
  }

  function update(dt, elapsed, playerPos) {
    // Update seated guests
    for (const s of seated) {
      s.avatar.animate(dt, 0, elapsed, 'idle');
    }

    for (let i = 0; i < visitors.length; i++) {
      const v = visitors[i];
      let moveSpeed = 0;

      if (v.state === 'admiring') {
        v.timer -= dt;
        if (v.lookAt) {
          const tx = v.lookAt[0] - v.x;
          const tz = v.lookAt[2] - v.z;
          v.yaw = lerpAngle(v.yaw, Math.atan2(-tx, -tz), 1 - Math.exp(-4.0 * dt));
          v.avatar.headPivot.rotation.y = Math.sin(elapsed * 0.65 + v.id * 1.9) * 0.16;
          v.avatar.headPivot.rotation.x = 0.08 + Math.sin(elapsed * 0.45 + v.id) * 0.04;
        }
        if (v.timer <= 0) pickNextPath(v);
      } else {
        const wp = v.queue[0];
        if (!wp) {
          v.state = 'admiring';
          v.pose = v.hasCamera && Math.random() > 0.35 ? 'photo' : 'idle';
          v.timer = 4.5 + Math.random() * 5.0;
        } else {
          let dx = wp.x - v.x;
          let dz = wp.z - v.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.38) {
            v.currentWp = wp;
            v.lookAt = wp.lookAt;
            v.queue.shift();
            if (v.queue.length === 0) {
              v.state = 'admiring';
              v.pose = v.hasCamera && Math.random() > 0.35 ? 'photo' : 'idle';
              v.timer = 4.5 + Math.random() * 5.0;
            }
          } else {
            dx /= dist; dz /= dist;
            let sepX = 0, sepZ = 0;
            for (let j = 0; j < visitors.length; j++) {
              if (i === j) continue;
              const o = visitors[j];
              const ox = v.x - o.x;
              const oz = v.z - o.z;
              const od = Math.hypot(ox, oz);
              if (od > 0.001 && od < 1.1) {
                const push = (1.1 - od) * 0.9;
                sepX += (ox / od) * push;
                sepZ += (oz / od) * push;
              }
            }
            if (playerPos) {
              const px = v.x - playerPos.x;
              const pz = v.z - playerPos.z;
              const pd = Math.hypot(px, pz);
              if (pd > 0.001 && pd < 1.2) {
                const push = (1.2 - pd) * 1.15;
                sepX += (px / pd) * push;
                sepZ += (pz / pd) * push;
              }
            }
            const vx = dx + sepX * 0.55;
            const vz = dz + sepZ * 0.55;
            const vLen = Math.hypot(vx, vz) || 1;
            const next = resolveMovement(v.x, v.z, v.x + (vx / vLen) * v.speed * dt, v.z + (vz / vLen) * v.speed * dt, 0.34);
            const moved = Math.hypot(next.x - v.x, next.z - v.z);
            v.x = next.x; v.z = next.z;
            moveSpeed = moved / Math.max(dt, 0.0001);
            if (moved > 0.001) {
              v.yaw = lerpAngle(v.yaw, Math.atan2(-(vx / vLen), -(vz / vLen)), 1 - Math.exp(-7.5 * dt));
            } else {
              v.timer += dt;
              if (v.timer > 1.8) { v.timer = 0; pickNextPath(v); }
            }
            v.avatar.headPivot.rotation.y *= Math.exp(-6 * dt);
          }
        }
      }

      v.avatar.root.position.set(v.x, 0, v.z);
      v.avatar.root.rotation.y = v.yaw;
      v.avatar.animate(dt, moveSpeed, elapsed, v.pose);
    }
  }

  function getPositions() {
    return [
      ...visitors.map((v) => ({ name: v.name, x: v.x, z: v.z, room: getRoomAt(v.x, v.z).id })),
      ...seated.map((s) => ({ name: s.name, x: s.x, z: s.z, room: getRoomAt(s.x, s.z).id }))
    ];
  }

  return { visitors, seated, update, getPositions };
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(t, 1);
}
