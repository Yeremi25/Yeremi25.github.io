import * as THREE from 'three';
import { toon, GEO } from './materials.js';

// ─────────────────────────────────────────────────────────────
//  ENEMIGOS
//  Escarabajo: persigue y embiste.  Escupidor: dispara de lejos.
//  Cornudo: grande, apunta y carga en línea recta.
// ─────────────────────────────────────────────────────────────

const WARN = new THREE.Color('#ff8a3c');
const WHITE = new THREE.Color('#ffffff');

class Enemy {
  constructor(game, pos, o) {
    this.game = game;
    this.pos = pos.clone(); this.pos.y = 0;
    this.vel = new THREE.Vector3();
    this.knock = new THREE.Vector3();
    this.maxHp = this.hp = o.hp;
    this.r = o.r;
    this.dmg = o.dmg;
    this.weight = o.weight || 1;
    this.blood = o.blood || '#ffcf4a';
    this.alive = true;
    this.flash = 0;
    this.warn = 0;
    this.mats = [];
    this.heading = Math.random() * Math.PI * 2;
    this.t = Math.random() * 10;
    this.spawnT = 0;
    this.stateT = 0;
    this.group = new THREE.Group();
    this.body = new THREE.Group();
    this.group.add(this.body);
    game.scene.add(this.group);
    // barra de vida
    this.bar = new THREE.Group();
    const bgM = new THREE.MeshBasicMaterial({ color: 0x1a0b1e, depthTest: false, transparent: true });
    const fgM = new THREE.MeshBasicMaterial({ color: 0xff4f6d, depthTest: false, transparent: true });
    this.barMats = [bgM, fgM];
    const bg = new THREE.Mesh(GEO.plane, bgM); bg.scale.set(1.0, 0.14, 1); bg.renderOrder = 10;
    const fg = new THREE.Mesh(GEO.plane, fgM); fg.scale.set(0.94, 0.08, 1); fg.renderOrder = 11;
    this.bar.add(bg, fg);
    this.fg = fg;
    this.bar.position.y = o.barH || 1.4;
    this.bar.visible = false;
    this.group.add(this.bar);
  }
  mat(c, e) { const m = toon(c, e); this.mats.push(m); return m; }
  m(geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, parent = this.body) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true;
    parent.add(m);
    return m;
  }
  get fwdX() { return Math.sin(this.heading); }
  get fwdZ() { return Math.cos(this.heading); }
  turnTo(a, rate, dt) {
    let d = a - this.heading;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.heading += Math.max(-rate * dt, Math.min(rate * dt, d));
  }
  toPlayer() {
    const p = this.game.player.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
    return { dx, dz, dist: Math.hypot(dx, dz), ang: Math.atan2(dx, dz) };
  }
  damage(n, dir, kb) {
    if (!this.alive) return false;
    this.hp -= n;
    this.flash = 1;
    this.knock.addScaledVector(dir, kb / this.weight);
    if (this.hp <= 0) { this.alive = false; return true; }
    return false;
  }
  baseUpdate(dt) {
    this.t += dt;
    if (this.spawnT < 1) {
      this.spawnT = Math.min(1, this.spawnT + dt * 3.5);
      const x = this.spawnT, c = 1.70158;
      const e = 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
      this.body.scale.setScalar(Math.max(0.01, e));
    }
    this.knock.multiplyScalar(Math.exp(-dt * 8));
    this.pos.addScaledVector(this.vel, dt).addScaledVector(this.knock, dt);
    const hit = this.game.collide(this.pos, this.r);
    this.group.position.copy(this.pos);
    this.body.rotation.y = this.heading;
    this.flash = Math.max(0, this.flash - dt * 6);
    const em = WARN.clone().multiplyScalar(this.warn * 0.8).add(WHITE.clone().multiplyScalar(this.flash));
    for (const m of this.mats) m.emissive.copy(em);
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.bar.visible = ratio < 1;
    this.fg.scale.x = 0.94 * ratio;
    this.fg.position.x = -(0.94 * (1 - ratio)) / 2;
    this.bar.quaternion.copy(this.game.camera.quaternion);
    return hit;
  }
  remove() {
    this.game.scene.remove(this.group);
    this.mats.forEach(m => m.dispose());
    this.barMats.forEach(m => m.dispose());
  }
}

// ── Escarabajo ──
export class Beetle extends Enemy {
  constructor(game, pos, lvl) {
    super(game, pos, { hp: 26 * lvl, r: 0.55, dmg: Math.round(10 * lvl), blood: '#ffcf4a', barH: 1.3 });
    const shell = this.mat('#e0336f'), shell2 = this.mat('#ff9ac0'), dark = this.mat('#2a1433');
    const eye = new THREE.MeshBasicMaterial({ color: 0xfff27a });
    this.m(GEO.sphere, dark, 0, 0.26, 0, 0.5, 0.2, 0.62);
    this.m(GEO.halfSphere, shell, 0, 0.26, 0, 0.56, 0.5, 0.72);
    this.m(GEO.sphere, shell2, 0, 0.27, 0, 0.05, 0.5, 0.7);
    this.m(GEO.sphere, shell2, 0.25, 0.5, -0.1, 0.1, 0.1, 0.1);
    this.m(GEO.sphere, shell2, -0.25, 0.5, -0.1, 0.1, 0.1, 0.1);
    this.m(GEO.sphere, dark, 0, 0.3, 0.62, 0.26, 0.22, 0.24);
    this.m(GEO.sphere, eye, 0.12, 0.38, 0.8, 0.06, 0.06, 0.06);
    this.m(GEO.sphere, eye, -0.12, 0.38, 0.8, 0.06, 0.06, 0.06);
    for (const s of [-1, 1]) {
      const md = this.m(GEO.cone, dark, s * 0.1, 0.24, 0.9, 0.05, 0.25, 0.05);
      md.rotation.set(Math.PI / 2, 0, s * 0.5);
    }
    this.legs = [];
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const piv = new THREE.Group();
      piv.position.set(s * 0.38, 0.25, (k - 1) * 0.32);
      this.body.add(piv);
      const l = this.m(GEO.cyl, dark, s * 0.22, -0.1, 0, 0.035, 0.5, 0.035, piv);
      l.rotation.z = s * 1.1;
      this.legs.push({ piv, phase: k * 2.1 + (s > 0 ? 0 : Math.PI) });
    }
    this.speed = 3.0 + Math.random() * 0.7;
    this.state = 'chase';
    this.cd = 0.6 + Math.random();
  }
  update(dt) {
    const { dist, ang } = this.toPlayer();
    this.cd -= dt; this.stateT -= dt;
    let moving = 0;
    switch (this.state) {
      case 'chase':
        this.turnTo(ang, 7, dt);
        this.vel.set(this.fwdX, 0, this.fwdZ).multiplyScalar(this.speed);
        moving = 1;
        if (dist < 2.4 && this.cd <= 0) { this.state = 'windup'; this.stateT = 0.5; this.vel.set(0, 0, 0); }
        break;
      case 'windup':
        this.turnTo(ang, 9, dt);
        this.vel.set(0, 0, 0);
        this.warn = 1 - this.stateT / 0.5;
        this.body.position.x = (Math.random() - 0.5) * 0.08;
        if (this.stateT <= 0) {
          this.state = 'lunge'; this.stateT = 0.22; this.hitDone = false; this.warn = 0; this.body.position.x = 0;
          this.vel.set(this.fwdX, 0, this.fwdZ).multiplyScalar(12);
        }
        break;
      case 'lunge':
        moving = 2;
        if (!this.hitDone && dist < this.r + this.game.player.r + 0.2) { this.hitDone = true; this.game.damagePlayer(this.dmg, this); }
        if (this.stateT <= 0) { this.state = 'recover'; this.stateT = 0.55; }
        break;
      case 'recover':
        this.vel.multiplyScalar(Math.exp(-dt * 10));
        if (this.stateT <= 0) { this.state = 'chase'; this.cd = 0.8 + Math.random() * 0.7; }
        break;
    }
    for (const l of this.legs) l.piv.rotation.y = Math.sin(this.t * (moving ? 16 : 3) + l.phase) * (moving ? 0.45 : 0.08);
    this.baseUpdate(dt);
  }
}

// ── Escupidor (planta-criatura que dispara) ──
export class Spitter extends Enemy {
  constructor(game, pos, lvl) {
    super(game, pos, { hp: 20 * lvl, r: 0.5, dmg: Math.round(8 * lvl), weight: 0.8, blood: '#8dff6a', barH: 1.9 });
    this.lvl = lvl;
    const base = this.mat('#2c8a5a'), bulb = this.mat('#3fe0c5'), petal = this.mat('#ff5fa2'), dark = this.mat('#1d0f2b');
    this.m(GEO.sphere, base, 0, 0.1, 0, 0.5, 0.22, 0.5);
    this.m(GEO.cyl, base, 0, 0.55, 0, 0.12, 0.9, 0.12);
    this.head = new THREE.Group(); this.head.position.y = 1.15; this.body.add(this.head);
    this.m(GEO.sphere, bulb, 0, 0, 0, 0.42, 0.4, 0.42, this.head);
    this.m(GEO.sphere, dark, 0, -0.02, 0.33, 0.18, 0.18, 0.12, this.head);
    const eye = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.m(GEO.sphere, eye, 0.17, 0.2, 0.3, 0.07, 0.07, 0.07, this.head);
    this.m(GEO.sphere, eye, -0.17, 0.2, 0.3, 0.07, 0.07, 0.07, this.head);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = this.m(GEO.cone, petal, Math.sin(a) * 0.38, 0.05, Math.cos(a) * 0.38, 0.13, 0.4, 0.13, this.head);
      p.rotation.set(Math.cos(a) * 1.3, 0, -Math.sin(a) * 1.3);
    }
    this.speed = 2.3;
    this.cd = 1.5 + Math.random() * 1.5;
    this.state = 'move';
    this.strafe = Math.random() < 0.5 ? 1 : -1;
  }
  update(dt) {
    const { dx, dz, dist, ang } = this.toPlayer();
    this.cd -= dt; this.stateT -= dt;
    this.turnTo(ang, 5, dt);
    let sc = 1;
    if (this.state === 'move') {
      const nx = dx / (dist || 1), nz = dz / (dist || 1);
      let vx = 0, vz = 0;
      if (dist < 6) { vx = -nx; vz = -nz; }
      else if (dist > 10) { vx = nx; vz = nz; }
      else { vx = -nz * this.strafe * 0.6; vz = nx * this.strafe * 0.6; }
      this.vel.set(vx, 0, vz).multiplyScalar(this.speed);
      if (Math.random() < dt * 0.3) this.strafe *= -1;
      if (this.cd <= 0 && dist < 15) { this.state = 'charge'; this.stateT = 0.6; }
    } else if (this.state === 'charge') {
      this.vel.set(0, 0, 0);
      const p = 1 - this.stateT / 0.6;
      sc = 1 + p * 0.4;
      this.warn = p;
      if (this.stateT <= 0) {
        this.warn = 0;
        const dir = new THREE.Vector3(dx, 0, dz).normalize();
        const origin = this.pos.clone().addScaledVector(dir, 0.6); origin.y = 1.1;
        this.game.spawnProjectile(origin, dir, 7.5 + this.lvl, this.dmg);
        this.state = 'move';
        this.cd = 2.0 + Math.random() * 1.2;
        this.head.scale.setScalar(0.75);
      }
    }
    if (this.state === 'move') this.head.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 8));
    else this.head.scale.setScalar(sc);
    this.head.position.y = 1.15 + Math.sin(this.t * 3) * 0.05;
    this.baseUpdate(dt);
  }
}

// ── Cornudo (bruto que carga) ──
export class Brute extends Enemy {
  constructor(game, pos, lvl) {
    super(game, pos, { hp: 85 * lvl, r: 0.95, dmg: Math.round(20 * lvl), weight: 3, blood: '#ff9a3c', barH: 2.2 });
    const hide = this.mat('#6b4bd6'), plate = this.mat('#ffcc4d'), dark = this.mat('#22163f'), horn = this.mat('#fff1d6');
    this.m(GEO.sphere, hide, 0, 0.95, 0, 0.95, 0.8, 1.15);
    this.m(GEO.sphere, dark, 0, 0.7, 0, 0.85, 0.5, 1.05);
    for (let i = 0; i < 4; i++) {
      const c = this.m(GEO.cone, plate, 0, 1.65, -0.5 + i * 0.35, 0.22, 0.5, 0.22);
      c.rotation.x = -0.3;
    }
    this.m(GEO.sphere, hide, 0, 0.95, 1.05, 0.5, 0.45, 0.5);
    const h = this.m(GEO.cone, horn, 0, 1.15, 1.55, 0.14, 0.7, 0.14); h.rotation.x = 1.1;
    const eye = new THREE.MeshBasicMaterial({ color: 0xff4f4f });
    this.m(GEO.sphere, eye, 0.28, 1.1, 1.38, 0.07, 0.07, 0.07);
    this.m(GEO.sphere, eye, -0.28, 1.1, 1.38, 0.07, 0.07, 0.07);
    this.legs = [];
    for (const [x, z, ph] of [[0.6, 0.55, 0], [-0.6, 0.55, Math.PI], [0.6, -0.55, Math.PI], [-0.6, -0.55, 0]]) {
      const l = this.m(GEO.cyl, dark, x, 0.3, z, 0.22, 0.6, 0.22);
      this.legs.push({ l, ph, z });
    }
    // línea de aviso de carga
    this.teleMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0, depthWrite: false });
    this.tele = new THREE.Mesh(GEO.plane, this.teleMat);
    this.tele.rotation.x = -Math.PI / 2;
    this.tele.position.set(0, 0.04, 5);
    this.tele.scale.set(1.6, 10, 1);
    this.body.add(this.tele);
    this.speed = 2.1;
    this.cd = 1.5;
    this.state = 'chase';
  }
  update(dt) {
    const { dist, ang } = this.toPlayer();
    this.cd -= dt; this.stateT -= dt;
    let moving = 0;
    switch (this.state) {
      case 'chase':
        this.turnTo(ang, 3, dt);
        this.vel.set(this.fwdX, 0, this.fwdZ).multiplyScalar(this.speed);
        moving = 1;
        if (dist < 9 && this.cd <= 0) { this.state = 'aim'; this.stateT = 0.9; this.vel.set(0, 0, 0); }
        break;
      case 'aim':
        if (this.stateT > 0.3) this.turnTo(ang, 5, dt);
        this.warn = 1 - this.stateT / 0.9;
        this.teleMat.opacity = 0.15 + this.warn * 0.35;
        if (this.stateT <= 0) {
          this.state = 'charge'; this.stateT = 0.75; this.hitDone = false; this.warn = 0; this.teleMat.opacity = 0;
          this.vel.set(this.fwdX, 0, this.fwdZ).multiplyScalar(14);
        }
        break;
      case 'charge':
        moving = 2;
        if (!this.hitDone && dist < this.r + this.game.player.r + 0.2) {
          this.hitDone = true;
          this.game.damagePlayer(this.dmg, this);
        }
        if (this.stateT <= 0) { this.state = 'stun'; this.stateT = 0.6; this.vel.set(0, 0, 0); }
        break;
      case 'stun':
        this.vel.set(0, 0, 0);
        if (this.stateT <= 0) { this.state = 'chase'; this.cd = 2 + Math.random(); }
        break;
    }
    for (const L of this.legs) L.l.position.y = 0.3 + Math.max(0, Math.sin(this.t * (moving === 2 ? 20 : 8) + L.ph)) * 0.12 * (moving ? 1 : 0);
    const hit = this.baseUpdate(dt);
    if (this.state === 'charge' && hit) {
      this.state = 'stun'; this.stateT = 1.3; this.vel.set(0, 0, 0);
      this.game.shake(0.35);
      this.game.burst(this.pos.clone().setY(1), '#cfc3ff', 14, 6, 0.15);
      this.game.sfx.stomp();
    }
  }
  remove() { super.remove(); this.teleMat.dispose(); }
}
