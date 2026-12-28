import * as THREE from 'three';
import { VISITOR_WAYPOINTS, resolveMovement, getRoomAt } from './museumLayout.js';
import { createVisitorAvatar } from './avatars.js';

const VISITOR_PRESETS = [
  { name: 'Riya', jacketColor: '#8d5b4c', pantsColor: '#2d3138', skinColor: '#c7936e', hairColor: '#1b1613', hasBag: true, hasScarf: true },
  { name: 'Kabir', jacketColor: '#436475', pantsColor: '#2f2d2a', skinColor: '#b9825c', hairColor: '#1a1714', hasCap: true },
  { name: 'Ananya', jacketColor: '#5c6b54', pantsColor: '#3a3c42', skinColor: '#d09b75', hairColor: '#211915', hasBag: true },
  { name: 'Rohan', jacketColor: '#c4a46e', pantsColor: '#252930', skinColor: '#bc8862', hairColor: '#191614', hasBag: false },
  { name: 'Meera', jacketColor: '#7a6352', pantsColor: '#262b33', skinColor: '#cf9b76', hairColor: '#241b17', hasScarf: true },
  { name: 'Arjun', jacketColor: '#334254', pantsColor: '#46413b', skinColor: '#c18c67', hairColor: '#141211', hasBag: true },
  { name: 'Priya', jacketColor: '#a86f56', pantsColor: '#2c2f36', skinColor: '#d19e7a', hairColor: '#1d1714', hasBag: false },
  { name: 'Dev', jacketColor: '#47554b', pantsColor: '#26292e', skinColor: '#b57e58', hairColor: '#1a1613', hasCap: true, hasBag: true }
];

const byId = (id) => VISITOR_WAYPOINTS.find((w) => w.id === id);

export function createVisitorsAI(scene) {
  const visitors = [];

  VISITOR_PRESETS.forEach((preset, idx) => {
    const avatar = createVisitorAvatar({
      ...preset,
      isPlayer: false
    });

    // Distribute initial spawns cleanly across both Main Hall & Memory Wing
    const startWps = ['m_west_1', 'm_north_w', 'm_north_e', 'm_west_3', 'w_north_1', 'w_north_3', 'w_east_2', 'w_south_2'];
    const startWp = byId(startWps[idx % startWps.length]) || VISITOR_WAYPOINTS[0];
    avatar.root.position.set(startWp.x, 0, startWp.z);
    scene.add(avatar.root);

    visitors.push({
      id: idx,
      name: preset.name,
      avatar,
      x: startWp.x,
      z: startWp.z,
      yaw: 0,
      speed: 1.05 + (idx % 3) * 0.18,
      state: 'admiring',
      timer: 1.5 + idx * 0.7,
      currentWp: startWp,
      queue: [], // waypoint path queue (routes cleanly through archway!)
      lookAt: startWp.lookAt
    });
  });

  function pickNextPath(visitor) {
    const candidates = VISITOR_WAYPOINTS.filter((w) => w.admire && w.id !== visitor.currentWp?.id);
    const target = candidates[Math.floor(Math.random() * candidates.length)];

    const fromRoom = getRoomAt(visitor.x, visitor.z).id;
    const toRoom = target.room;

    const path = [];
    // If crossing between Main Hall and Memory Wing, always route cleanly through the archway!
    if (fromRoom === 'main' && toRoom === 'wing') {
      path.push(byId('m_east_hub'), byId('arch_mid'), byId('w_entry_hub'));
    } else if (fromRoom === 'wing' && toRoom === 'main') {
      path.push(byId('w_entry_hub'), byId('arch_mid'), byId('m_east_hub'));
    }
    path.push(target);
    visitor.queue = path;
    visitor.state = 'walking';
  }

  function update(dt, elapsed, playerPos) {
    for (let i = 0; i < visitors.length; i++) {
      const v = visitors[i];
      let moveSpeed = 0;

      if (v.state === 'admiring') {
        v.timer -= dt;
        // Gently face exhibit
        if (v.lookAt) {
          const tx = v.lookAt[0] - v.x;
          const tz = v.lookAt[2] - v.z;
          const targetYaw = Math.atan2(-tx, -tz);
          v.yaw = lerpAngle(v.yaw, targetYaw, dt * 3.5);
          // Subtle admiring head glance
          v.avatar.headPivot.rotation.y = Math.sin(elapsed * 0.7 + v.id * 1.9) * 0.18;
          v.avatar.headPivot.rotation.x = 0.08 + Math.sin(elapsed * 0.5 + v.id) * 0.05;
        }
        if (v.timer <= 0) {
          pickNextPath(v);
        }
      } else {
        const wp = v.queue[0];
        if (!wp) {
          v.state = 'admiring';
          v.timer = 4.0 + Math.random() * 4.5;
        } else {
          let dx = wp.x - v.x;
          let dz = wp.z - v.z;
          const dist = Math.hypot(dx, dz);

          if (dist < 0.35) {
            v.currentWp = wp;
            v.lookAt = wp.lookAt;
            v.queue.shift();
            if (v.queue.length === 0) {
              v.state = 'admiring';
              v.timer = 4.5 + Math.random() * 4.5;
            }
          } else {
            dx /= dist;
            dz /= dist;

            // Soft separation from other AI visitors & player so crowds stay natural
            let sepX = 0;
            let sepZ = 0;
            for (let j = 0; j < visitors.length; j++) {
              if (i === j) continue;
              const o = visitors[j];
              const ox = v.x - o.x;
              const oz = v.z - o.z;
              const od = Math.hypot(ox, oz);
              if (od > 0.001 && od < 1.05) {
                const push = (1.05 - od) * 0.9;
                sepX += (ox / od) * push;
                sepZ += (oz / od) * push;
              }
            }
            if (playerPos) {
              const px = v.x - playerPos.x;
              const pz = v.z - playerPos.z;
              const pd = Math.hypot(px, pz);
              if (pd > 0.001 && pd < 1.15) {
                const push = (1.15 - pd) * 1.1;
                sepX += (px / pd) * push;
                sepZ += (pz / pd) * push;
              }
            }

            const vx = (dx + sepX * 0.55);
            const vz = (dz + sepZ * 0.55);
            const vLen = Math.hypot(vx, vz) || 1;
            const step = v.speed * dt;
            const nextX = v.x + (vx / vLen) * step;
            const nextZ = v.z + (vz / vLen) * step;

            const resolved = resolveMovement(v.x, v.z, nextX, nextZ, 0.34);
            const moved = Math.hypot(resolved.x - v.x, resolved.z - v.z);
            v.x = resolved.x;
            v.z = resolved.z;
            moveSpeed = moved / Math.max(dt, 0.0001);

            if (moved > 0.001) {
              const targetYaw = Math.atan2(-(vx / vLen), -(vz / vLen));
              v.yaw = lerpAngle(v.yaw, targetYaw, 1 - Math.exp(-7.5 * dt));
            } else {
              // Stuck briefly against obstacle -> re-pick waypoint gracefully
              v.timer += dt;
              if (v.timer > 1.8) {
                v.timer = 0;
                pickNextPath(v);
              }
            }
            v.avatar.headPivot.rotation.y *= Math.exp(-6 * dt);
          }
        }
      }

      v.avatar.root.position.set(v.x, 0, v.z);
      v.avatar.root.rotation.y = v.yaw;
      v.avatar.animate(dt, moveSpeed, elapsed);
    }
  }

  function getPositions() {
    return visitors.map((v) => ({
      name: v.name,
      x: v.x,
      z: v.z,
      room: getRoomAt(v.x, v.z).id
    }));
  }

  return { visitors, update, getPositions };
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(t, 1);
}
