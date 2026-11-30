import * as THREE from 'three';
import { toon, GEO } from './materials.js';

// ─────────────────────────────────────────────────────────────
//  SALAS: islas flotantes de baldosas, con biomas de colores.
// ─────────────────────────────────────────────────────────────

export const BIOMES = [
  { name: 'Pantano Esmeralda', tiles: ['#1f7a63', '#248a6f', '#1b6a58', '#2b9a7c'], rock: '#3d2f63', rock2: '#56458a',
    glow: '#7dffb0', glow2: '#ffd166', fog: '#1a1033', void: '#0d0820', grass: '#4fd18a' },
  { name: 'Cavernas de Cristal', tiles: ['#3c3080', '#483aa0', '#352a70', '#5245b2'], rock: '#251d4d', rock2: '#3a2f73',
    glow: '#ff7ad9', glow2: '#7af0ff', fog: '#150b2c', void: '#0a0618', grass: '#a98cff' },
  { name: 'Dunas de Ámbar', tiles: ['#b86a3c', '#c97a4c', '#a85c34', '#d48c57'], rock: '#5e2f3d', rock2: '#7d4250',
    glow: '#ffe066', glow2: '#ff6b4a', fog: '#2c1324', void: '#170a14', grass: '#ffcf70' },
  { name: 'Fosa Volcánica', tiles: ['#4c2535', '#5c2c3e', '#41202e', '#683242'], rock: '#22121f', rock2: '#3a1e30',
    glow: '#ff5a3c', glow2: '#ffb347', fog: '#1c0912', void: '#0e050a', grass: '#ff8a5c' },
];

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];

export function buildRoom(scene, index) {
  const biome = BIOMES[(index - 1) % BIOMES.length];
  const half = 14;
  const group = new THREE.Group();
  scene.add(group);
  const mats = [], geos = [];
  const M = (c, e) => { const m = toon(c, e); mats.push(m); return m; };
  const B = (c, e = {}) => { const m = new THREE.MeshBasicMaterial({ color: c, ...e }); mats.push(m); return m; };
  const add = (geo, mat, x, y, z, sx, sy, sz, parent = group) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const rockMat = M(biome.rock), rock2Mat = M(biome.rock2);
  const glowMat = M(biome.glow, { emissive: biome.glow, emissiveIntensity: 0.9 });
  const glow2Mat = M(biome.glow2, { emissive: biome.glow2, emissiveIntensity: 0.9 });

  // ── Piso de baldosas ──
  const tileGeo = new THREE.BoxGeometry(1.94, 0.5, 1.94);
  geos.push(tileGeo);
  const n = half;
  const tiles = new THREE.InstancedMesh(tileGeo, M('#ffffff'), n * n);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    dummy.position.set(-half + 1 + i * 2, -0.25 + Math.random() * 0.05, -half + 1 + j * 2);
    dummy.updateMatrix();
    tiles.setMatrixAt(k, dummy.matrix);
    col.set(pick(biome.tiles));
    if ((i + j) % 2) col.multiplyScalar(0.9);
    tiles.setColorAt(k, col);
    k++;
  }
  tiles.receiveShadow = true;
  group.add(tiles);

  // Runas brillantes en el centro
  for (const [r0, r1, op] of [[3.3, 3.5, 0.5], [5.6, 5.75, 0.3]]) {
    const rg = new THREE.RingGeometry(r0, r1, 72);
    rg.rotateX(-Math.PI / 2);
    geos.push(rg);
    const m = new THREE.Mesh(rg, B(biome.glow, { transparent: true, opacity: op }));
    m.position.y = 0.03;
    group.add(m);
  }

  // Base de la isla (acantilado)
  add(GEO.box, rockMat, 0, -2.3, 0, half * 2 + 0.6, 3.6, half * 2 + 0.6);
  add(GEO.box, rock2Mat, 0, -4.6, 0, half * 2 - 2, 1.6, half * 2 - 2);

  // ── Muros del fondo (lados lejanos de la cámara) ──
  for (let t = -half - 1; t <= half + 1; t += rnd(1.3, 2)) {
    const h = rnd(2, 5.5);
    add(GEO.box, Math.random() < 0.3 ? rock2Mat : rockMat, -half - 1.1 + rnd(-0.3, 0.3), h / 2 - 0.3, t, rnd(1.6, 2.6), h, rnd(1.5, 2.3)).rotation.y = rnd(-0.3, 0.3);
    const h2 = rnd(2, 5.5);
    add(GEO.box, Math.random() < 0.3 ? rock2Mat : rockMat, t, h2 / 2 - 0.3, -half - 1.1 + rnd(-0.3, 0.3), rnd(1.5, 2.3), h2, rnd(1.6, 2.6)).rotation.y = rnd(-0.3, 0.3);
  }
  // Bordes bajos al frente (no tapan la vista)
  for (let t = -half; t <= half; t += rnd(1.2, 2.2)) {
    add(GEO.box, rockMat, half + 0.5, rnd(0.05, 0.3), t, rnd(0.6, 1.1), rnd(0.5, 0.9), rnd(0.8, 1.4)).rotation.y = rnd(0, 1);
    add(GEO.box, rockMat, t, rnd(0.05, 0.3), half + 0.5, rnd(0.8, 1.4), rnd(0.5, 0.9), rnd(0.6, 1.1)).rotation.y = rnd(0, 1);
  }

  // Cristales gigantes en la esquina del fondo
  for (let i = 0; i < 7; i++) {
    const c = add(GEO.cone, i % 2 ? glowMat : glow2Mat, -half - 0.5 + rnd(-1, 2.5), 0, half - 3 + rnd(-2, 2), rnd(0.3, 0.6), rnd(2, 4.5), rnd(0.3, 0.6));
    c.position.y = c.scale.y / 2;
    c.rotation.set(rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4));
  }
  for (let i = 0; i < 7; i++) {
    const c = add(GEO.cone, i % 2 ? glow2Mat : glowMat, half - 3 + rnd(-2, 2), 0, -half - 0.5 + rnd(-1, 2.5), rnd(0.3, 0.6), rnd(2, 4.5), rnd(0.3, 0.6));
    c.position.y = c.scale.y / 2;
    c.rotation.set(rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4));
  }

  // ── Portal (salida) en la esquina lejana ──
  const portalPos = new THREE.Vector3(-half + 2.6, 0, -half + 2.6);
  const spawn = new THREE.Vector3(half - 3.5, 0, half - 3.5);
  const portal = new THREE.Group();
  portal.position.copy(portalPos);
  portal.rotation.y = Math.PI / 4;
  group.add(portal);
  add(GEO.cyl, rock2Mat, 0, 0.08, 0, 1.8, 0.16, 1.8, portal);
  const ringGeo = new THREE.TorusGeometry(1.3, 0.14, 12, 48);
  geos.push(ringGeo);
  const ringMat = M('#5a5470', { emissive: '#000000' });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = 1.55;
  ring.castShadow = true;
  portal.add(ring);
  const discGeo = new THREE.CircleGeometry(1.18, 40);
  geos.push(discGeo);
  const discMat = B(biome.glow, { transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.position.y = 1.55;
  portal.add(disc);
  for (const sx of [-1, 1]) add(GEO.box, rockMat, sx * 1.45, 0.9, 0, 0.35, 1.8, 0.35, portal);
  const portalLight = new THREE.PointLight(biome.glow, 0, 9, 2);
  portalLight.position.set(0, 1.6, 0);
  portal.add(portalLight);

  // ── Pilares ──
  const pillars = [];
  const want = 3 + ((Math.random() * 3) | 0);
  for (let tries = 0; tries < 80 && pillars.length < want; tries++) {
    const x = rnd(-half + 3.5, half - 3.5), z = rnd(-half + 3.5, half - 3.5);
    if (Math.hypot(x - spawn.x, z - spawn.z) < 5) continue;
    if (Math.hypot(x - portalPos.x, z - portalPos.z) < 4.5) continue;
    if (Math.hypot(x, z) < 2.5) continue;
    if (pillars.some(p => Math.hypot(p.x - x, p.z - z) < 5.5)) continue;
    // Cada pilar tiene sus propios materiales para poder volverse transparente
    const pm = [rock2Mat, rockMat, glowMat, glow2Mat].map(m => { const c = m.clone(); c.transparent = true; mats.push(c); return c; });
    pillars.push({ x, z, r: 0.95, mats: pm, alpha: 1 });
    add(GEO.cyl, pm[0], x, 0.2, z, 1.05, 0.4, 1.05);
    add(GEO.cyl, pm[1], x, 1.7, z, 0.78, 3.0, 0.78);
    add(GEO.cyl, pm[0], x, 3.25, z, 0.95, 0.25, 0.95);
    for (let c = 0; c < 4; c++) {
      const cr = add(GEO.cone, c % 2 ? pm[2] : pm[3], x + rnd(-0.4, 0.4), 3.7, z + rnd(-0.4, 0.4), rnd(0.15, 0.28), rnd(0.6, 1.2), rnd(0.15, 0.28));
      cr.rotation.set(rnd(-0.5, 0.5), 0, rnd(-0.5, 0.5));
    }
  }

  // ── Decoración: hongos luminosos y pasto ──
  const capMat = M(biome.glow2, { emissive: biome.glow2, emissiveIntensity: 0.7 });
  const stemMat = M('#f3e6d0');
  const grassMat = M(biome.grass);
  for (let i = 0; i < 30; i++) {
    const side = Math.random() < 0.5;
    const t = rnd(-half + 1, half - 1), o = rnd(-half + 0.4, -half + 1.6);
    const x = side ? o : t, z = side ? t : o;
    if (Math.hypot(x - portalPos.x, z - portalPos.z) < 2.5) continue;
    const s = rnd(0.7, 1.5);
    add(GEO.cyl, stemMat, x, 0.15 * s, z, 0.06 * s, 0.3 * s, 0.06 * s);
    add(GEO.sphere, capMat, x, 0.32 * s, z, 0.22 * s, 0.12 * s, 0.22 * s);
  }
  for (let i = 0; i < 70; i++) {
    const x = rnd(-half + 0.5, half - 0.5), z = rnd(-half + 0.5, half - 0.5);
    if (Math.hypot(x, z) < 6 && Math.random() < 0.7) continue;
    for (let b = 0; b < 3; b++) {
      const g = add(GEO.cone, grassMat, x + rnd(-0.15, 0.15), 0.15, z + rnd(-0.15, 0.15), 0.05, rnd(0.25, 0.45), 0.05);
      g.rotation.set(rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4));
      g.castShadow = false;
    }
  }

  // Luces de color en el fondo
  for (const [x, z, c] of [[-half + 1, half - 4, biome.glow], [half - 4, -half + 1, biome.glow2]]) {
    const l = new THREE.PointLight(c, 40, 16, 2);
    l.position.set(x, 3, z);
    group.add(l);
  }

  // ── Partículas flotantes (ambiente) ──
  const NM = 160;
  const mp = new Float32Array(NM * 3), ms = new Float32Array(NM);
  for (let i = 0; i < NM; i++) {
    mp[i * 3] = rnd(-half, half); mp[i * 3 + 1] = rnd(0, 7); mp[i * 3 + 2] = rnd(-half, half);
    ms[i] = rnd(0.2, 0.7);
  }
  const mg = new THREE.BufferGeometry();
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  geos.push(mg);
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({
    color: biome.glow, size: 0.14, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  mats.push(motes.material);
  group.add(motes);

  let portalOn = false, pt = 0;

  return {
    biome, half, group, pillars, spawn, portalPos,
    get portalActive() { return portalOn; },
    setPortal(on) {
      portalOn = on;
      ringMat.color.set(on ? biome.glow : '#5a5470');
      ringMat.emissive.set(on ? biome.glow : '#000000');
      ringMat.emissiveIntensity = on ? 0.8 : 0;
    },
    update(dt) {
      for (let i = 0; i < NM; i++) {
        mp[i * 3 + 1] += dt * ms[i];
        mp[i * 3] += Math.sin(mp[i * 3 + 1] * 1.3 + i) * dt * 0.15;
        if (mp[i * 3 + 1] > 7) mp[i * 3 + 1] = 0;
      }
      mg.attributes.position.needsUpdate = true;
      pt += dt;
      const target = portalOn ? 0.55 + Math.sin(pt * 4) * 0.15 : 0;
      discMat.opacity += (target - discMat.opacity) * Math.min(1, dt * 4);
      disc.rotation.z += dt * 1.5;
      portalLight.intensity += ((portalOn ? 25 : 0) - portalLight.intensity) * Math.min(1, dt * 3);
      ring.rotation.z += dt * (portalOn ? 0.8 : 0.1);
    },
    // Pilares entre la cámara y el jugador se vuelven semitransparentes
    fadeOccluders(player, dt) {
      const k = Math.SQRT1_2;
      for (const p of pillars) {
        const dx = p.x - player.x, dz = p.z - player.z;
        const toward = (dx + dz) * k;      // hacia la cámara
        const side = Math.abs((dx - dz) * k); // de lado en pantalla
        const target = toward > 0 && toward < 7 && side < 1.9 ? 0.3 : 1;
        p.alpha += (target - p.alpha) * Math.min(1, dt * 10);
        for (const m of p.mats) { m.opacity = p.alpha; m.depthWrite = p.alpha > 0.95; }
      }
    },
    // Mantiene algo dentro de la sala y fuera de los pilares. Devuelve true si chocó.
    collide(pos, r) {
      const lim = half - 0.4 - r;
      let hit = false;
      if (pos.x > lim) { pos.x = lim; hit = true; }
      if (pos.x < -lim) { pos.x = -lim; hit = true; }
      if (pos.z > lim) { pos.z = lim; hit = true; }
      if (pos.z < -lim) { pos.z = -lim; hit = true; }
      for (const p of pillars) {
        const dx = pos.x - p.x, dz = pos.z - p.z, d = Math.hypot(dx, dz), min = p.r + r;
        if (d < min && d > 1e-4) { pos.x = p.x + (dx / d) * min; pos.z = p.z + (dz / d) * min; hit = true; }
      }
      return hit;
    },
    blocked(pos, r) {
      if (Math.abs(pos.x) > half - 0.4 - r || Math.abs(pos.z) > half - 0.4 - r) return true;
      return pillars.some(p => Math.hypot(pos.x - p.x, pos.z - p.z) < p.r + r);
    },
    dispose() {
      scene.remove(group);
      mats.forEach(m => m.dispose());
      geos.forEach(g => g.dispose());
    },
  };
}
