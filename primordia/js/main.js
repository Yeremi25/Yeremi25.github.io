import * as THREE from 'three';
import { Creature, defaultGenome } from './creature.js';
import { buildRoom } from './world.js';
import { Beetle, Spitter, Brute } from './enemies.js';
import { BRANCHES, MUTATIONS, pickMutations, formName, tintGenome } from './mutations.js';
import { sfx, initAudio } from './audio.js';
import { GEO } from './materials.js';

const $ = id => document.getElementById(id);
const V3 = () => new THREE.Vector3();

// ── Render ──
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0d0820');
scene.fog = new THREE.Fog('#1a1033', 32, 70);

// Cámara estilo isométrico, desde arriba en diagonal
const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.5, 200);
const CAM_OFF = new THREE.Vector3(10.5, 16, 10.5);
const CAM_F = new THREE.Vector3(-1, 0, -1).normalize(); // "arriba" en pantalla
const CAM_R = new THREE.Vector3(1, 0, -1).normalize();  // "derecha" en pantalla
const camTarget = V3();

const hemi = new THREE.HemisphereLight(0xa8dcff, 0x3a1850, 1.3);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xff7ad9, 0.8);
rim.position.set(-10, 6, -12);
scene.add(rim);

let camZoom = 1;
function onResize() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  // En pantallas angostas (celular vertical) alejamos la cámara para ver más
  camZoom = aspect < 1 ? Math.min(1.9, 1 + (1 - aspect) * 1.2) : 1;
}
window.addEventListener('resize', onResize);
onResize();

// ── Estado ──
const BASE_STATS = {
  maxHp: 100, speed: 6.2, dmg: 12, range: 1.8, arc: 1.8, atkCd: 0.36, crit: 0.05,
  dashCd: 0.85, dashTime: 0.17, dashSpeed: 21,
  armor: 0, lifesteal: 0, thorns: 0, knock: 5, dashDmg: 0, dashKnock: 0, stomp: 0,
};
const G = {
  state: 'start', room: null, roomN: 1, enemies: [], projectiles: [], orbs: [], parts: [], nums: [],
  teles: [], slashes: [], queue: [], spawnT: 0, cleared: false, shake: 0, hitstop: 0, kills: 0,
  pendingEvo: 0, dna: 0, level: 0, need: 10, transitioning: false, cards: [], lvl: 1,
};
let S, genome, taken, counts, P, creature;

const game = {
  scene, camera,
  player: null,
  collide: (p, r) => G.room.collide(p, r),
  damagePlayer: (d, src) => damagePlayer(d, src),
  spawnProjectile: (o, d, s, dmg) => spawnProjectile(o, d, s, dmg),
  burst: (...a) => burst(...a),
  shake: v => { G.shake = Math.max(G.shake, v); },
  sfx,
};

// ── Entrada ──
const keys = {};
let attackReq = false, dashReq = false, mouseDown = false, usingMouse = false;
// Táctil
const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 };
let touchAttack = false, lastTouch = 0;
const fromTouch = () => performance.now() - lastTouch < 1000;
const mouseNDC = new THREE.Vector2();
const aimPoint = V3();
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);

window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (G.state === 'play') {
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') { dashReq = true; e.preventDefault(); }
    if (e.code === 'KeyJ') { attackReq = true; usingMouse = false; }
  }
  if (G.state === 'cards' && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) chooseCard(+e.code.slice(-1) - 1);
  if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
canvas.addEventListener('mousemove', e => {
  if (fromTouch()) return;
  mouseNDC.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  usingMouse = true;
});
canvas.addEventListener('mousedown', e => {
  if (G.state !== 'play' || fromTouch()) return;
  if (e.button === 0) { attackReq = true; mouseDown = true; usingMouse = true; }
  if (e.button === 2) dashReq = true;
});
window.addEventListener('mouseup', e => { if (e.button === 0) mouseDown = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());

// ── Controles táctiles: joystick flotante a la izquierda, botones a la derecha ──
if (isTouch) {
  document.body.classList.add('touch');
  const zone = $('stick-zone'), base = $('stick-base'), knob = $('stick-knob');
  const R = 55;
  const moveKnob = (x, y) => {
    let dx = x - stick.ox, dy = y - stick.oy;
    const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    stick.x = d > 6 ? dx / R : 0;
    stick.y = d > 6 ? dy / R : 0;
  };
  zone.addEventListener('pointerdown', e => {
    lastTouch = performance.now();
    if (stick.id !== null) return;
    stick.id = e.pointerId;
    stick.ox = e.clientX; stick.oy = e.clientY;
    base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px';
    base.classList.add('on');
    try { zone.setPointerCapture(e.pointerId); } catch (_) {}
    moveKnob(e.clientX, e.clientY);
  });
  zone.addEventListener('pointermove', e => { if (e.pointerId === stick.id) { lastTouch = performance.now(); moveKnob(e.clientX, e.clientY); } });
  const endStick = e => {
    if (e.pointerId !== stick.id) return;
    stick.id = null; stick.x = 0; stick.y = 0;
    knob.style.transform = '';
    base.classList.remove('on');
  };
  zone.addEventListener('pointerup', endStick);
  zone.addEventListener('pointercancel', endStick);

  const hold = (el, on, off) => {
    el.addEventListener('pointerdown', e => { e.preventDefault(); lastTouch = performance.now(); el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch (_) {} on(); });
    const up = () => { el.classList.remove('down'); off && off(); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };
  hold($('t-attack'), () => { if (G.state === 'play') { attackReq = true; touchAttack = true; usingMouse = false; } }, () => { touchAttack = false; });
  hold($('t-dash'), () => { if (G.state === 'play') dashReq = true; });
  $('t-pause').addEventListener('click', () => togglePause());
  window.addEventListener('touchstart', () => { lastTouch = performance.now(); }, { passive: true });
}

// ── Utilidades visuales ──
const partMats = new Map();
function partMat(c) {
  if (!partMats.has(c)) partMats.set(c, new THREE.MeshBasicMaterial({ color: c }));
  return partMats.get(c);
}
function burst(pos, color, n = 10, speed = 5, size = 0.12, life = 0.6, up = 1) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(GEO.ico, partMat(color));
    m.position.copy(pos);
    const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random() * 0.8);
    const v = new THREE.Vector3(Math.cos(a) * s, (1 + Math.random() * 2) * up * speed * 0.4, Math.sin(a) * s);
    const sz = size * (0.6 + Math.random() * 0.8);
    m.scale.setScalar(sz);
    scene.add(m);
    G.parts.push({ m, v, life, max: life, sz });
  }
}
function ringFx(pos, color, radius, life = 0.35) {
  const geo = new THREE.RingGeometry(0.8, 1, 48);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(pos); m.position.y = 0.06;
  scene.add(m);
  G.slashes.push({ m, life, max: life, grow: radius });
}
function slashFx(heading, range, arc, color) {
  const geo = new THREE.RingGeometry(range * 0.45, range, 28, 1, -Math.PI / 2 - arc / 2, arc);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(P.pos); m.position.y = 0.5 * creature.s;
  m.rotation.y = heading;
  scene.add(m);
  G.slashes.push({ m, life: 0.16, max: 0.16 });
}
const dmgLayer = $('dmg-layer');
function dmgNumber(pos, text, cls = '') {
  const el = document.createElement('div');
  el.className = 'dmg ' + cls;
  el.textContent = text;
  dmgLayer.appendChild(el);
  G.nums.push({ el, pos: pos.clone().setY(1.6), t: 0, dx: (Math.random() - 0.5) * 30 });
}
let bannerTimer = null;
function banner(title, sub = '', color = '') {
  const b = $('banner');
  b.innerHTML = `<div class="b-title" style="${color ? `color:${color}` : ''}">${title}</div>${sub ? `<div class="b-sub">${sub}</div>` : ''}`;
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.remove('show'), 2200);
}

// ── Partida ──
function dnaNeed(l) { return 10 + l * 6; }

function newRun() {
  clearEntities();
  S = { ...BASE_STATS };
  genome = defaultGenome();
  taken = [];
  counts = { alado: 0, depredador: 0, coloso: 0, neutral: 0 };
  P = { hp: S.maxHp, vel: V3(), invuln: 0, dashT: 0, dashCd: 0, atkCd: 0, dashDir: new THREE.Vector3(0, 0, 1), dashHits: new Set(), r: 0.45, moveDir: V3() };
  if (creature) creature.dispose();
  creature = new Creature(scene, genome);
  creature.onFootstep = (p, legs) => {
    if (legs >= 2 && Math.random() < 0.5) { G.shake = Math.max(G.shake, 0.06); burst(p.clone().setY(0.1), '#d8c9b0', 3, 2, 0.08, 0.4, 0.5); }
  };
  P.pos = creature.pos;
  game.player = P;
  Object.assign(G, { dna: 0, level: 0, need: dnaNeed(0), kills: 0, pendingEvo: 0 });
  renderMutList();
  startRoom(1);
}

function clearEntities() {
  G.enemies.forEach(e => e.remove());
  G.projectiles.forEach(p => scene.remove(p.m));
  G.orbs.forEach(o => scene.remove(o.m));
  G.parts.forEach(p => scene.remove(p.m));
  G.teles.forEach(t => { scene.remove(t.m); t.m.material.dispose(); });
  G.slashes.forEach(s => { scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); });
  G.nums.forEach(n => n.el.remove());
  Object.assign(G, { enemies: [], projectiles: [], orbs: [], parts: [], teles: [], slashes: [], nums: [] });
}

function startRoom(n) {
  clearEntities();
  if (G.room) G.room.dispose();
  G.roomN = n;
  G.lvl = 1 + (n - 1) * 0.15;
  G.room = buildRoom(scene, n);
  scene.fog.color.set(G.room.biome.fog);
  scene.background.set(G.room.biome.void);
  creature.place(G.room.spawn, Math.atan2(CAM_F.x, CAM_F.z));
  P.vel.set(0, 0, 0);
  camTarget.copy(P.pos);
  G.queue = makeWave(n);
  G.cleared = false;
  G.spawnT = 1.4;
  $('room-name').textContent = `Sala ${n}`;
  $('room-sub').textContent = G.room.biome.name;
  banner(`Sala ${n}`, G.room.biome.name);
}

function makeWave(n) {
  const total = 4 + n * 2;
  const q = [];
  for (let i = 0; i < total; i++) {
    const r = Math.random();
    if (n >= 3 && r < 0.14) q.push('brute');
    else if (r < (n === 1 ? 0.25 : 0.38)) q.push('spitter');
    else q.push('beetle');
  }
  if (n >= 2 && n % 3 === 0 && !q.includes('brute')) q[q.length - 1] = 'brute';
  return q;
}

function spawnTelegraph(type) {
  const pos = V3();
  for (let i = 0; i < 40; i++) {
    const h = G.room.half - 2;
    pos.set((Math.random() * 2 - 1) * h, 0, (Math.random() * 2 - 1) * h);
    if (pos.distanceTo(P.pos) > 6 && !G.room.blocked(pos, 1.1)) break;
  }
  const geo = new THREE.RingGeometry(0.6, 0.85, 32);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: type === 'brute' ? 0xffb238 : 0xff4f6d, transparent: true, opacity: 0.8, depthWrite: false }));
  m.position.copy(pos); m.position.y = 0.05;
  scene.add(m);
  G.teles.push({ m, pos, type, t: 0.9 });
}

function spawnEnemy(type, pos) {
  const C = type === 'brute' ? Brute : type === 'spitter' ? Spitter : Beetle;
  G.enemies.push(new C(game, pos, G.lvl));
  burst(pos.clone().setY(0.3), '#ffffff', 8, 4, 0.1, 0.4);
}

function spawnProjectile(origin, dir, speed, dmg) {
  const m = new THREE.Mesh(GEO.sphere, partMat('#c6ff4a'));
  m.scale.setScalar(0.26);
  const glow = new THREE.Mesh(GEO.sphere, partMat('#5cff8a'));
  glow.scale.setScalar(1.4);
  glow.material.transparent = true;
  m.add(glow);
  m.position.copy(origin);
  scene.add(m);
  G.projectiles.push({ m, pos: origin.clone(), vel: dir.clone().multiplyScalar(speed), life: 3.5, dmg, r: 0.28 });
  sfx.shoot();
}

function dropOrbs(pos, n) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(GEO.ico, partMat(i % 3 ? '#6dfcff' : '#b4f06a'));
    m.scale.setScalar(0.14);
    m.position.copy(pos).setY(0.6);
    scene.add(m);
    const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 3;
    G.orbs.push({ m, pos: m.position, vel: new THREE.Vector3(Math.cos(a) * s, 5 + Math.random() * 3, Math.sin(a) * s), age: 0 });
  }
}

// ── Combate ──
function aimDir() {
  if (usingMouse) {
    const d = V3().subVectors(aimPoint, P.pos); d.y = 0;
    if (d.lengthSq() > 0.01) return d.normalize();
  }
  // Sin mouse (celular o teclado): apunta solo al enemigo más cercano
  const f = creature.fwd(V3());
  let best = null, bestScore = Infinity;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT < 0.6) continue;
    const d = V3().subVectors(e.pos, P.pos); d.y = 0;
    const dist = d.length();
    if (dist > S.range + creature.s * 0.5 + 2.5) continue;
    const score = dist - f.dot(d.normalize()) * 1.5; // prefiere los que tienes enfrente
    if (score < bestScore) { bestScore = score; best = d; }
  }
  return best || f;
}

function damageEnemy(e, base, dir, kb, quiet = false) {
  let dmg = base, crit = false;
  if (Math.random() < S.crit) { dmg *= 1.8; crit = true; }
  dmg = Math.round(dmg);
  const killed = e.damage(dmg, dir, kb);
  dmgNumber(e.pos, dmg, crit ? 'crit' : '');
  burst(e.pos.clone().setY(0.6), e.blood, crit ? 10 : 6, 5, 0.1, 0.45);
  if (!quiet) (crit ? sfx.crit : sfx.hit)();
  if (killed) onKill(e);
  return killed;
}

function onKill(e) {
  G.kills++;
  const big = e instanceof Brute;
  burst(e.pos.clone().setY(0.6), e.blood, big ? 30 : 16, big ? 8 : 6, big ? 0.2 : 0.14, 0.8);
  ringFx(e.pos, e.blood, big ? 3 : 1.8);
  dropOrbs(e.pos, big ? 10 : e instanceof Spitter ? 3 : 2 + ((Math.random() * 2) | 0));
  sfx.kill();
  G.shake = Math.max(G.shake, big ? 0.5 : 0.18);
}

function doAttack() {
  P.atkCd = S.atkCd;
  creature.attackT = creature.attackDur = Math.min(0.22, S.atkCd * 0.7);
  const aim = aimDir();
  creature.heading = Math.atan2(aim.x, aim.z);
  P.vel.addScaledVector(aim, 3.5);
  const range = S.range + creature.s * 0.5;
  const tint = genome.claws ? '#ffe066' : '#ffffff';
  slashFx(creature.heading, range, S.arc, tint);
  sfx.bite();
  let hit = 0;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT < 0.6) continue;
    const d = V3().subVectors(e.pos, P.pos); d.y = 0;
    const dist = d.length() - e.r;
    if (dist > range) continue;
    const ang = d.length() > 0.01 ? aim.angleTo(d.clone().normalize()) : 0;
    if (ang > S.arc / 2 && dist > 0.5) continue;
    damageEnemy(e, S.dmg, d.normalize(), S.knock, hit > 0);
    hit++;
  }
  if (hit) {
    G.hitstop = 0.05;
    G.shake = Math.max(G.shake, 0.18);
    if (S.lifesteal) heal(S.lifesteal * Math.min(hit, 3));
  }
}

function startDash() {
  const d = P.moveDir.lengthSq() > 0.01 ? P.moveDir.clone() : creature.fwd(V3());
  P.dashDir.copy(d.normalize());
  P.dashT = S.dashTime;
  P.dashCd = S.dashCd;
  P.invuln = Math.max(P.invuln, S.dashTime + 0.08);
  P.dashHits = new Set();
  creature.heading = Math.atan2(d.x, d.z);
  creature.dashing = true;
  sfx.dash();
  burst(P.pos.clone().setY(0.2), '#ffffff', 6, 3, 0.08, 0.3, 0.3);
}

function endDash() {
  creature.dashing = false;
  if (S.stomp) {
    const R = 2.8;
    for (const e of G.enemies) {
      if (!e.alive) continue;
      const d = V3().subVectors(e.pos, P.pos); d.y = 0;
      if (d.length() < R + e.r) damageEnemy(e, S.stomp, d.normalize(), 8, true);
    }
    ringFx(P.pos, '#ffcf70', R);
    burst(P.pos.clone().setY(0.2), '#d8c9b0', 14, 6, 0.12, 0.5, 0.4);
    G.shake = Math.max(G.shake, 0.4);
    sfx.stomp();
  }
}

function heal(n) {
  const before = P.hp;
  P.hp = Math.min(S.maxHp, P.hp + n);
  if (P.hp - before >= 1) dmgNumber(P.pos, '+' + Math.round(P.hp - before), 'heal');
}

function damagePlayer(dmg, src) {
  if (G.state !== 'play' || P.invuln > 0) return;
  const d = Math.max(1, Math.round(dmg * (1 - S.armor)));
  P.hp -= d;
  P.invuln = 0.6;
  creature.flash = 1;
  creature.flashColor.set('#ff3b5c');
  G.shake = Math.max(G.shake, 0.45);
  G.hitstop = 0.06;
  dmgNumber(P.pos, '-' + d, 'hurt');
  sfx.hurt();
  $('vignette').classList.remove('hit'); void $('vignette').offsetWidth; $('vignette').classList.add('hit');
  if (src && src.alive && src.pos) {
    const away = V3().subVectors(P.pos, src.pos).setY(0).normalize();
    P.vel.addScaledVector(away, 8);
    if (S.thorns) damageEnemy(src, S.thorns, away.negate(), 4, true);
  }
  if (P.hp <= 0) die();
}

function die() {
  P.hp = 0;
  G.state = 'dead';
  sfx.die();
  burst(P.pos.clone().setY(0.5), genome.color, 40, 7, 0.16, 1.2);
  creature.root.visible = false;
  setTimeout(() => {
    $('dead-stats').innerHTML = `
      <div><b>${G.roomN - 1}</b><span>salas superadas</span></div>
      <div><b>${G.kills}</b><span>presas cazadas</span></div>
      <div><b>${taken.length}</b><span>mutaciones</span></div>
      <div><b>${formName(counts)}</b><span>forma final</span></div>`;
    show('dead');
  }, 1200);
}

// ── Evolución ──
function gainDna(n) {
  G.dna += n;
  while (G.dna >= G.need) {
    G.dna -= G.need;
    G.level++;
    G.need = dnaNeed(G.level);
    G.pendingEvo++;
    sfx.levelUp();
  }
}

function openCards() {
  G.state = 'cards';
  mouseDown = false;
  G.cards = pickMutations(genome, S, taken);
  const row = $('card-row');
  row.innerHTML = '';
  G.cards.forEach((m, i) => {
    const b = BRANCHES[m.branch];
    const el = document.createElement('button');
    el.className = 'card';
    el.style.setProperty('--c', b.color);
    el.innerHTML = `
      <div class="c-branch">${b.icon} Línea ${b.name}</div>
      <div class="c-icon">${m.icon}</div>
      <div class="c-name">${m.name}</div>
      <div class="c-desc">${m.desc}</div>
      <div class="c-bonus">${m.bonus}</div>
      <div class="c-key">${i + 1}</div>`;
    el.addEventListener('click', () => chooseCard(i));
    el.addEventListener('mouseenter', () => sfx.card());
    row.appendChild(el);
  });
  $('cards-sub').textContent = `Nivel de ADN ${G.level} · forma actual: ${formName(counts)}`;
  show('cards');
}

function chooseCard(i) {
  if (G.state !== 'cards' || !G.cards[i]) return;
  const m = G.cards[i];
  const oldForm = formName(counts);
  const oldMax = S.maxHp;
  m.apply(S, genome);
  if (!m.repeat) taken.push(m.id);
  counts[m.branch]++;
  tintGenome(genome, counts);
  creature.build();
  P.hp = Math.min(S.maxHp, P.hp + (S.maxHp - oldMax) + 10 + (m.heal || 0));
  creature.flash = 1.4;
  creature.flashColor.set(BRANCHES[m.branch].color);
  burst(P.pos.clone().setY(0.6), BRANCHES[m.branch].color, 30, 6, 0.14, 0.9);
  ringFx(P.pos, BRANCHES[m.branch].color, 3.5, 0.5);
  sfx.evolve();
  hide('cards');
  G.pendingEvo--;
  G.state = 'play';
  const newForm = formName(counts);
  if (newForm !== oldForm) banner(`¡Evolucionaste en ${newForm}!`, m.name, BRANCHES[m.branch].color);
  else banner(m.name, m.bonus, BRANCHES[m.branch].color);
  renderMutList();
}

function renderMutList() {
  const list = $('mut-list');
  list.innerHTML = taken.map(id => {
    const m = pickById(id);
    return `<span class="mut" title="${m.name}: ${m.bonus}" style="--c:${BRANCHES[m.branch].color}">${m.icon}</span>`;
  }).join('');
  $('branches').innerHTML = ['alado', 'depredador', 'coloso'].map(b =>
    `<span class="br" style="--c:${BRANCHES[b].color}">${BRANCHES[b].icon} ${counts ? counts[b] : 0}</span>`).join('');
  $('form-name').textContent = counts ? formName(counts) : 'Lagarto';
}
const pickById = id => MUTATIONS.find(m => m.id === id);

// ── Pantallas ──
function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function togglePause() {
  if (G.state === 'play') { G.state = 'paused'; show('pause'); }
  else if (G.state === 'paused') { G.state = 'play'; hide('pause'); }
}
function goFullscreen() {
  if (!isTouch) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req && !document.fullscreenElement) {
    Promise.resolve(req.call(el)).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
  }
}
$('btn-start').addEventListener('click', () => {
  goFullscreen();
  initAudio();
  hide('start');
  show('hud');
  newRun();
  G.state = 'play';
});
$('btn-retry').addEventListener('click', () => {
  goFullscreen();
  initAudio();
  hide('dead');
  newRun();
  G.state = 'play';
});
$('btn-resume').addEventListener('click', togglePause);

function nextRoom() {
  if (G.transitioning) return;
  G.transitioning = true;
  sfx.portal();
  $('fade').classList.add('on');
  setTimeout(() => {
    startRoom(G.roomN + 1);
    $('fade').classList.remove('on');
    G.transitioning = false;
  }, 450);
}

// ── Bucle principal ──
const clock = new THREE.Clock();
let hudCache = '';

function update(dt) {
  const room = G.room;
  room.update(dt);

  // Movimiento
  let ix = 0, iz = 0;
  if (keys.KeyW || keys.ArrowUp) iz += 1;
  if (keys.KeyS || keys.ArrowDown) iz -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  ix += stick.x; iz -= stick.y;
  const dir = V3().addScaledVector(CAM_F, iz).addScaledVector(CAM_R, ix);
  if (dir.lengthSq() > 1) dir.normalize();
  else if (dir.lengthSq() > 0 && stick.id === null) dir.normalize();
  P.moveDir.copy(dir);

  P.atkCd -= dt; P.dashCd -= dt; P.invuln -= dt;

  if (dashReq && P.dashCd <= 0 && P.dashT <= 0) startDash();
  dashReq = false;

  if (P.dashT > 0) {
    P.dashT -= dt;
    P.pos.addScaledVector(P.dashDir, S.dashSpeed * dt);
    P.vel.copy(P.dashDir).multiplyScalar(S.speed);
    if (Math.random() < 0.6) burst(P.pos.clone().setY(0.4), genome.wings ? genome.wingColor : '#ffffff', 1, 0.5, 0.1, 0.25, 0);
    if (S.dashDmg) {
      for (const e of G.enemies) {
        if (!e.alive || P.dashHits.has(e)) continue;
        if (e.pos.distanceTo(P.pos) < e.r + P.r + 0.5) {
          P.dashHits.add(e);
          damageEnemy(e, S.dashDmg, P.dashDir.clone(), 4 + S.dashKnock);
          G.hitstop = 0.04;
        }
      }
    }
    if (P.dashT <= 0) endDash();
    creature.moveSpeed = S.dashSpeed * 0.5;
  } else {
    const target = dir.clone().multiplyScalar(S.speed * (creature.attackT > 0 ? 0.45 : 1));
    P.vel.lerp(target, 1 - Math.exp(-dt * 14));
    P.pos.addScaledVector(P.vel, dt);
    creature.moveSpeed = P.vel.length();
  }
  G.room.collide(P.pos, P.r * creature.s);
  creature.moveDir.copy(P.vel).setY(0);
  if (creature.moveDir.lengthSq() > 0.01) creature.moveDir.normalize();

  // Apuntar
  raycaster.setFromCamera(mouseNDC, camera);
  raycaster.ray.intersectPlane(groundPlane, aimPoint);

  // Ataque
  if ((attackReq || mouseDown || touchAttack) && P.atkCd <= 0 && P.dashT <= 0) doAttack();
  attackReq = false;
  if (creature.attackT > 0) creature.attackT -= dt;

  // Girar hacia donde camina
  if (creature.attackT <= 0 && P.dashT <= 0 && dir.lengthSq() > 0) {
    const a = Math.atan2(dir.x, dir.z);
    let d = a - creature.heading;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    creature.heading += d * Math.min(1, dt * 14);
  }
  creature.update(dt);
  room.fadeOccluders(P.pos, dt);
  creature.root.visible = G.state === 'dead' ? false : !(P.invuln > 0 && P.dashT <= 0 && Math.floor(P.invuln * 20) % 2);

  // Oleadas
  G.spawnT -= dt;
  const alive = G.enemies.filter(e => e.alive).length;
  const maxAlive = 4 + Math.floor(G.roomN / 2);
  if (G.queue.length && G.spawnT <= 0 && alive + G.teles.length < maxAlive) {
    spawnTelegraph(G.queue.shift());
    G.spawnT = 0.45;
  }
  for (const t of G.teles) {
    t.t -= dt;
    const s = 1 + Math.sin(t.t * 20) * 0.1;
    t.m.scale.set(s, 1, s);
    if (t.t <= 0) { scene.remove(t.m); t.m.geometry.dispose(); t.m.material.dispose(); spawnEnemy(t.type, t.pos); }
  }
  G.teles = G.teles.filter(t => t.t > 0);

  // Enemigos
  for (const e of G.enemies) if (e.alive) e.update(dt);
  for (let i = 0; i < G.enemies.length; i++) {
    const a = G.enemies[i];
    if (!a.alive) continue;
    for (let j = i + 1; j < G.enemies.length; j++) {
      const b = G.enemies[j];
      if (!b.alive) continue;
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = a.r + b.r;
      if (d < min && d > 1e-4) {
        const push = (min - d) / 2;
        a.pos.x -= dx / d * push; a.pos.z -= dz / d * push;
        b.pos.x += dx / d * push; b.pos.z += dz / d * push;
      }
    }
  }
  G.enemies = G.enemies.filter(e => { if (!e.alive) { e.remove(); return false; } return true; });

  if (!G.cleared && !G.queue.length && !G.teles.length && !G.enemies.length) {
    G.cleared = true;
    room.setPortal(true);
    heal(S.maxHp * 0.1);
    banner('¡Sala despejada!', 'El portal se abrió', '#7dffb0');
    sfx.portal();
  }

  // Proyectiles
  for (const p of G.projectiles) {
    p.life -= dt;
    p.pos.addScaledVector(p.vel, dt);
    p.m.position.copy(p.pos);
    p.m.rotation.y += dt * 5;
    const dx = p.pos.x - P.pos.x, dz = p.pos.z - P.pos.z;
    if (Math.hypot(dx, dz) < p.r + P.r * creature.s) {
      if (P.invuln <= 0) { damagePlayer(p.dmg, null); p.life = 0; }
    }
    if (room.blocked(p.pos, 0.1)) p.life = 0;
    if (p.life <= 0) { burst(p.pos, '#c6ff4a', 6, 3, 0.08, 0.3); scene.remove(p.m); }
  }
  G.projectiles = G.projectiles.filter(p => p.life > 0);

  // ADN
  for (const o of G.orbs) {
    o.age += dt;
    const d = V3().subVectors(P.pos, o.pos); d.y = 0;
    const dist = d.length();
    if (o.age > 0.5 && (dist < 3.5 || G.cleared)) {
      o.vel.addScaledVector(d.normalize(), dt * 60);
      o.vel.multiplyScalar(Math.exp(-dt * 3));
    } else {
      o.vel.x *= Math.exp(-dt * 2); o.vel.z *= Math.exp(-dt * 2);
    }
    o.vel.y -= 22 * dt;
    o.pos.addScaledVector(o.vel, dt);
    if (o.pos.y < 0.35) { o.pos.y = 0.35; o.vel.y = Math.abs(o.vel.y) * 0.4; }
    o.m.rotation.y += dt * 4;
    o.m.rotation.x += dt * 3;
    if (o.age > 0.5 && dist < 0.7 * creature.s + 0.3) {
      o.dead = true;
      scene.remove(o.m);
      gainDna(1);
      sfx.pickup();
    }
  }
  G.orbs = G.orbs.filter(o => !o.dead);

  if (G.pendingEvo > 0 && G.state === 'play' && P.dashT <= 0) openCards();

  // Portal
  if (G.cleared && !G.orbs.length && P.pos.distanceTo(room.portalPos) < 1.6) nextRoom();
}

function updateFx(dt) {
  for (const p of G.parts) {
    p.life -= dt;
    p.v.y -= 14 * dt;
    p.m.position.addScaledVector(p.v, dt);
    if (p.m.position.y < 0.05) { p.m.position.y = 0.05; p.v.multiplyScalar(0.5); p.v.y *= -0.4; }
    p.m.scale.setScalar(p.sz * Math.max(0, p.life / p.max));
    if (p.life <= 0) scene.remove(p.m);
  }
  G.parts = G.parts.filter(p => p.life > 0);
  for (const s of G.slashes) {
    s.life -= dt;
    const k = Math.max(0, s.life / s.max);
    s.m.material.opacity = k * 0.8;
    if (s.grow) s.m.scale.setScalar(0.3 + (1 - k) * s.grow);
    if (s.life <= 0) { scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); }
  }
  G.slashes = G.slashes.filter(s => s.life > 0);
  const w = window.innerWidth, h = window.innerHeight;
  for (const n of G.nums) {
    n.t += dt;
    const p = n.pos.clone(); p.y += n.t * 1.5;
    p.project(camera);
    const x = (p.x * 0.5 + 0.5) * w + n.dx * n.t, y = (-p.y * 0.5 + 0.5) * h;
    const sc = n.t < 0.1 ? 0.6 + n.t * 6 : 1.2 - Math.min(0.3, n.t * 0.4);
    n.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${sc})`;
    n.el.style.opacity = String(Math.max(0, 1 - Math.max(0, n.t - 0.4) / 0.45));
    if (n.t > 0.85) n.el.remove();
  }
  G.nums = G.nums.filter(n => n.t <= 0.85);
}

function updateCamera(dt) {
  if (!P) {
    camera.position.copy(CAM_OFF).add(camTarget);
    camera.lookAt(camTarget);
    return;
  }
  const lead = usingMouse ? V3().subVectors(aimPoint, P.pos).setY(0).clampLength(0, 6).multiplyScalar(0.18) : V3();
  const desired = V3().copy(P.pos).add(lead);
  camTarget.lerp(desired, 1 - Math.exp(-dt * 6));
  G.shake = Math.max(0, G.shake - dt * 1.8);
  const sh = G.shake * G.shake * 0.8;
  camera.position.copy(camTarget).addScaledVector(CAM_OFF, camZoom).add(new THREE.Vector3((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh));
  camera.lookAt(camTarget);
  sun.position.copy(camTarget).add(new THREE.Vector3(7, 18, 4));
  sun.target.position.copy(camTarget);
}

function updateHud() {
  if (!P) return;
  const hpR = Math.max(0, P.hp / S.maxHp);
  const dnaR = G.dna / G.need;
  const key = `${Math.ceil(P.hp)}|${S.maxHp}|${G.dna}|${G.need}|${G.level}`;
  if (key !== hudCache) {
    hudCache = key;
    $('hp-fill').style.width = (hpR * 100) + '%';
    $('hp-text').textContent = `${Math.ceil(P.hp)} / ${S.maxHp}`;
    $('dna-fill').style.width = (dnaR * 100) + '%';
    $('dna-text').textContent = `ADN ${G.dna} / ${G.need}`;
  }
  const dashR = P.dashCd > 0 ? 1 - P.dashCd / S.dashCd : 1;
  $('dash-ind').style.setProperty('--p', Math.max(0, Math.min(1, dashR)));
  $('dash-ind').classList.toggle('ready', dashR >= 1);
}

// Fondo animado para la pantalla de inicio
function idleScene() {
  if (!G.room) {
    G.room = buildRoom(scene, 1);
    scene.fog.color.set(G.room.biome.fog);
    scene.background.set(G.room.biome.void);
    camTarget.set(0, 0, 0);
  }
}

function loop() {
  requestAnimationFrame(loop);
  let dt = Math.min(clock.getDelta(), 1 / 30);
  if (G.state === 'play') {
    if (G.hitstop > 0) { G.hitstop -= dt; dt = 0.0001; }
    update(dt);
  } else if (G.state === 'dead') {
    G.room.update(dt);
    for (const e of G.enemies) e.baseUpdate(dt * 0.3);
  } else if (G.state === 'start') {
    idleScene();
    G.room.update(dt);
    const t = clock.elapsedTime * 0.15;
    camTarget.set(Math.sin(t) * 3, 0, Math.cos(t) * 3);
  }
  if (G.state !== 'paused' && G.state !== 'cards') updateFx(dt);
  else if (creature) creature.update(dt * 0.4);
  updateCamera(dt);
  updateHud();
  renderer.render(scene, camera);
}
loop();

// Para depurar desde la consola del navegador
window.__primordia = { G, get P() { return P; }, get S() { return S; }, get genome() { return genome; }, gainDna, chooseCard };
