import * as THREE from 'three';
import { toon, GEO } from './materials.js';

// ─────────────────────────────────────────────────────────────
//  CRIATURA PROCEDURAL
//  Todo el cuerpo se construye a partir de un "genoma".
//  Cambiar el genoma y llamar build() = la criatura evoluciona.
// ─────────────────────────────────────────────────────────────

const UP = new THREE.Vector3(0, 1, 0);
const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3();
const tD = new THREE.Vector3(), tE = new THREE.Vector3(), tF = new THREE.Vector3();
const _pb = new THREE.Vector3();

function placeBone(mesh, a, b, thick) {
  _pb.subVectors(b, a);
  const len = _pb.length();
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.scale.set(thick, Math.max(len, 0.001), thick);
  if (len > 1e-5) mesh.quaternion.setFromUnitVectors(UP, _pb.divideScalar(len));
}

export function defaultGenome() {
  return {
    wings: 0,   // 0 nada, 1 membranas, 2 alas plenas
    claws: 0,   // 0, 1 garras, 2 garras de hoz
    jaw: 0,     // mandíbula feroz
    legs: 0,    // 0, 1 patas fuertes, 2 titánicas
    hunch: 0,   // lomo encorvado
    spikes: 0,  // púas dorsales
    horns: 0,   // cuernos
    size: 1,
    color: '#46d68c',
    belly: '#e4ffb8',
    accent: '#ffd166',
    wingColor: '#8fe8ff',
  };
}

export class Creature {
  constructor(scene, genome) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.pos = new THREE.Vector3();
    this.heading = 0;
    this.moveSpeed = 0;
    this.moveDir = new THREE.Vector3();
    this.t = 0;
    this.gait = 0;
    this.wingPhase = 0;
    this.attackT = 0;
    this.attackDur = 0.2;
    this.dashing = false;
    this.flash = 0;
    this.flashColor = new THREE.Color(1, 1, 1);
    this.onFootstep = null;
    this.genome = genome || defaultGenome();
    this.mats = [];
    this.ownGeos = [];
    this.build();
  }

  mat(c, extra) { const m = toon(c, extra); this.mats.push(m); return m; }
  mesh(geo, mat, parent) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    (parent || this.root).add(m);
    return m;
  }
  fwd(out = new THREE.Vector3()) { return out.set(Math.sin(this.heading), 0, Math.cos(this.heading)); }

  clear() {
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.mats.forEach(m => m.dispose());
    this.ownGeos.forEach(g => g.dispose());
    this.mats = [];
    this.ownGeos = [];
  }

  dispose() { this.clear(); this.scene.remove(this.root); }

  build() {
    this.clear();
    const g = this.genome, s = g.size;
    this.s = s;
    const skin = this.mat(g.color);
    const belly = this.mat(g.belly);
    const accent = this.mat(g.accent);
    const dark = this.mat('#1a1030');
    const white = this.mat('#ffffff');
    const bone = this.mat('#fff4dc');
    this.baseH = (0.40 + g.legs * 0.17) * s;

    // ── Cabeza ──
    const head = new THREE.Group();
    head.rotation.order = 'YXZ';
    this.root.add(head);
    this.head = head;
    const js = 1 + g.jaw * 0.2;
    const skull = this.mesh(GEO.sphere, skin, head);
    skull.scale.set(0.34 * s * js, 0.27 * s, 0.42 * s);
    skull.position.set(0, 0.04 * s, 0.05 * s);
    const snout = this.mesh(GEO.sphere, skin, head);
    snout.scale.set(0.24 * s * js, 0.16 * s, 0.31 * s * js);
    snout.position.set(0, 0, 0.36 * s);
    for (const side of [-1, 1]) {
      const eye = this.mesh(GEO.sphere, white, head);
      eye.scale.setScalar(0.1 * s);
      eye.position.set(side * 0.2 * s, 0.15 * s, 0.2 * s);
      const pupil = this.mesh(GEO.sphere, dark, head);
      pupil.scale.setScalar(0.058 * s);
      pupil.position.set(side * 0.255 * s, 0.17 * s, 0.25 * s);
      if (g.hunch || g.horns) {
        const brow = this.mesh(GEO.sphere, skin, head);
        brow.scale.set(0.12 * s, 0.05 * s, 0.1 * s);
        brow.position.set(side * 0.19 * s, 0.25 * s, 0.2 * s);
        brow.rotation.z = side * 0.4;
      }
    }
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.08 * s, 0.02 * s);
    head.add(jaw);
    this.jaw = jaw;
    const lower = this.mesh(GEO.sphere, belly, jaw);
    lower.scale.set(0.22 * s * js, 0.08 * s, 0.36 * s * js);
    lower.position.set(0, -0.03 * s, 0.3 * s);
    if (g.jaw || g.claws) {
      const n = g.jaw ? 6 : 4;
      const tl = (0.07 + g.jaw * 0.06) * s;
      for (let i = 0; i < n; i++) {
        const a = -0.9 + (1.8 * i) / (n - 1);
        const x = Math.sin(a) * 0.15 * s * js, z = 0.3 * s + Math.cos(a) * 0.2 * s * js;
        const lt = this.mesh(GEO.cone, bone, jaw);
        lt.scale.set(0.03 * s, tl, 0.03 * s);
        lt.position.set(x, 0.03 * s + tl * 0.4, z);
        const ut = this.mesh(GEO.cone, bone, head);
        ut.scale.set(0.03 * s, tl, 0.03 * s);
        ut.position.set(x, -0.1 * s - tl * 0.3, z + 0.04 * s);
        ut.rotation.x = Math.PI;
      }
    }
    if (g.horns) {
      for (const side of [-1, 1]) {
        const h = this.mesh(GEO.cone, accent, head);
        h.scale.set(0.075 * s, 0.42 * s, 0.075 * s);
        h.position.set(side * 0.17 * s, 0.3 * s, -0.08 * s);
        h.rotation.set(-0.8, 0, -side * 0.35);
      }
      const nose = this.mesh(GEO.cone, accent, head);
      nose.scale.set(0.06 * s, 0.24 * s, 0.06 * s);
      nose.position.set(0, 0.17 * s, 0.45 * s);
      nose.rotation.x = 0.5;
    }

    // ── Cuerpo y cola (cadena de segmentos) ──
    this.nBody = 3;
    this.nTail = 7;
    this.segs = [];
    const fwd = this.fwd(tA);
    for (let i = 0; i < this.nBody + this.nTail; i++) {
      const isBody = i < this.nBody;
      const ti = (i - this.nBody + 1) / (this.nTail + 1);
      let r = isBody ? (0.4 - i * 0.035) * s : (0.3 * (1 - ti) + 0.05) * s;
      if (isBody && g.hunch) r *= 1 + g.hunch * 0.2 * (i === 0 ? 1 : i === 1 ? 0.7 : 0.25);
      if (isBody && g.legs) r *= 1 + g.legs * 0.06;
      const grp = new THREE.Group();
      this.root.add(grp);
      const body = this.mesh(GEO.sphere, skin, grp);
      body.scale.set(r, r * 0.82, r * 1.45);
      if (isBody) {
        const b = this.mesh(GEO.sphere, belly, grp);
        b.scale.set(r * 0.78, r * 0.5, r * 1.3);
        b.position.y = -r * 0.34;
      }
      if (i % 2 === 0) {
        const d = this.mesh(GEO.sphere, accent, grp);
        d.scale.setScalar(r * 0.3);
        d.position.set(0, r * 0.72, 0);
      }
      if (g.spikes && i < this.nBody + 5) {
        const h = r * (1.0 + g.spikes * 0.4);
        const c = this.mesh(GEO.cone, bone, grp);
        c.scale.set(r * 0.26, h, r * 0.26);
        c.position.set(0, r * 0.7 + h * 0.4, -r * 0.1);
        c.rotation.x = -0.45;
      }
      if (g.hunch && i === 1) {
        const hump = this.mesh(GEO.sphere, skin, grp);
        hump.scale.set(r * 0.85, r * 0.6, r * 1.1);
        hump.position.y = r * 0.55;
      }
      const pos = this.pos.clone().addScaledVector(fwd, -(i + 1) * 0.4 * s);
      pos.y = this.baseH;
      this.segs.push({ grp, r, pos, isBody });
    }

    // ── Patas (con cinemática inversa y pasos procedurales) ──
    this.legs = [];
    const la = (0.34 + 0.17 * g.legs) * s, lb = (0.4 + 0.19 * g.legs) * s;
    const th = (0.085 + 0.05 * g.legs) * s;
    const defs = [
      { seg: 0, side: 1, front: true, grp: 0 },
      { seg: 0, side: -1, front: true, grp: 1 },
      { seg: 2, side: 1, front: false, grp: 1 },
      { seg: 2, side: -1, front: false, grp: 0 },
    ];
    for (const d of defs) {
      const thigh = this.mesh(GEO.taper, skin);
      const shin = this.mesh(GEO.taper, skin);
      const knee = this.mesh(GEO.sphere, skin);
      knee.scale.setScalar(th * 1.05);
      const foot = new THREE.Group();
      this.root.add(foot);
      const pad = this.mesh(GEO.sphere, skin, foot);
      pad.scale.set(th * 1.6, th * 0.7, th * 2.0);
      pad.position.z = th * 0.5;
      let clawLen = 0.05 * s;
      if (d.front && g.claws) clawLen = (0.14 + 0.13 * g.claws) * s;
      else if (!d.front && g.legs) clawLen = (0.06 + 0.04 * g.legs) * s;
      for (let k = 0; k < 3; k++) {
        const c = this.mesh(GEO.cone, bone, foot);
        c.scale.set(th * 0.38, clawLen, th * 0.38);
        c.position.set((k - 1) * th * 0.75, 0, th * 1.6 + clawLen * 0.4);
        c.rotation.x = Math.PI / 2 + (d.front && g.claws ? 0.35 : 0.15);
      }
      this.legs.push({
        ...d, a: la, b: lb, th, thigh, shin, knee, foot,
        hip: new THREE.Vector3(), rest: new THREE.Vector3(), footPos: new THREE.Vector3(),
        from: new THREE.Vector3(), to: new THREE.Vector3(), st: 0, stepping: false, init: false,
      });
    }

    // ── Alas ──
    this.wings = [];
    if (g.wings) {
      const span = (0.75 + g.wings * 0.8) * s;
      const sh = new THREE.Shape();
      sh.moveTo(0, -0.02 * span);
      sh.lineTo(span * 0.4, -span * 0.16);
      sh.lineTo(span, -span * 0.06);
      sh.quadraticCurveTo(span * 0.86, span * 0.1, span * 0.84, span * 0.26);
      sh.quadraticCurveTo(span * 0.68, span * 0.16, span * 0.58, span * 0.4);
      sh.quadraticCurveTo(span * 0.42, span * 0.24, span * 0.3, span * 0.5);
      sh.quadraticCurveTo(span * 0.16, span * 0.3, 0, span * 0.34);
      sh.lineTo(0, -0.02 * span);
      const geo = new THREE.ShapeGeometry(sh, 6);
      geo.rotateX(-Math.PI / 2);
      this.ownGeos.push(geo);
      const memMat = this.mat(g.wingColor, { side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const s0 = this.segs[0];
      for (const side of [1, -1]) {
        const pivot = new THREE.Group();
        s0.grp.add(pivot);
        pivot.position.set(side * s0.r * 0.45, s0.r * 0.7, -s0.r * 0.1);
        const m = this.mesh(geo, memMat, pivot);
        m.scale.x = side;
        const e = this.mesh(GEO.cyl, accent, pivot);
        placeBone(e, new THREE.Vector3(0, 0, 0), new THREE.Vector3(side * span, 0, span * 0.06), 0.03 * s * (1 + g.wings * 0.4));
        // dedos del ala
        for (const [fx, fz] of [[0.84, -0.26], [0.58, -0.4], [0.3, -0.5]]) {
          const f = this.mesh(GEO.cyl, accent, pivot);
          placeBone(f, new THREE.Vector3(side * span * 0.42, 0, span * 0.14), new THREE.Vector3(side * span * fx, 0, span * fz), 0.018 * s * (1 + g.wings * 0.3));
        }
        this.wings.push({ pivot, side });
      }
    }

    for (const leg of this.legs) leg.init = false;
  }

  // Coloca la criatura en un punto (al entrar a una sala).
  place(pos, heading) {
    this.pos.copy(pos);
    this.pos.y = 0;
    this.heading = heading;
    const f = this.fwd(tA);
    this.segs.forEach((sg, i) => {
      sg.pos.copy(this.pos).addScaledVector(f, -(i + 1) * 0.4 * this.s);
      sg.pos.y = this.baseH;
    });
    for (const leg of this.legs) { leg.init = false; leg.stepping = false; }
  }

  canStep(leg) { return !this.legs.some(o => o.stepping && o.grp !== leg.grp); }

  update(dt) {
    const g = this.genome, s = this.s;
    this.t += dt;
    const sp = this.moveSpeed;
    const moveAmt = Math.min(1, sp / 4);
    this.gait += dt * (3 + sp * 1.4);
    const fwd = this.fwd(tA);
    const right = tB.set(fwd.z, 0, -fwd.x);
    const wig = Math.sin(this.gait) * 0.1 * s * moveAmt;

    // Cabeza: mordida, respiración
    let lunge = 0, open = 0.06 + Math.sin(this.t * 2) * 0.03;
    if (this.attackT > 0) {
      const p = 1 - this.attackT / this.attackDur;
      lunge = Math.sin(Math.PI * p) * 0.35 * s;
      open = p < 0.35 ? (p / 0.35) * 0.95 : 0.95 * (1 - (p - 0.35) / 0.65);
    }
    const bob = Math.abs(Math.sin(this.gait)) * 0.03 * s * moveAmt + Math.sin(this.t * 2.2) * 0.012 * s;
    const hp = tC.copy(this.pos).addScaledVector(fwd, 0.3 * s + lunge).addScaledVector(right, wig);
    hp.y = this.baseH + g.hunch * 0.24 * s + 0.1 * s + bob;
    this.head.position.copy(hp);
    this.head.rotation.set(0.06 + g.hunch * 0.14 - lunge * 0.3, this.heading - wig * 1.2, 0);
    this.jaw.rotation.x = open;

    // Cadena: cada segmento sigue al anterior → la cola ondula sola
    let prev = hp;
    for (let i = 0; i < this.segs.length; i++) {
      const sg = this.segs[i];
      const spc = i === 0 ? 0.36 * s : sg.isBody ? 0.38 * s : 0.3 * s;
      let dx = sg.pos.x - prev.x, dz = sg.pos.z - prev.z;
      let L = Math.hypot(dx, dz);
      if (L < 1e-4) { dx = -fwd.x; dz = -fwd.z; L = 1; }
      sg.pos.x = prev.x + (dx / L) * spc;
      sg.pos.z = prev.z + (dz / L) * spc;
      if (!sg.isBody) {
        const sway = Math.sin(this.t * 2.5 - i * 0.7) * 0.012 * s * (i - this.nBody + 1);
        sg.pos.x += right.x * sway;
        sg.pos.z += right.z * sway;
      }
      if (sg.isBody) sg.pos.y = this.baseH + bob + g.hunch * 0.22 * s * (i === 0 ? 0.8 : i === 1 ? 0.4 : 0);
      else {
        const ti = (i - this.nBody + 1) / this.nTail;
        sg.pos.y = Math.max(sg.r * 0.8, this.baseH * (1 - ti * 0.85));
      }
      sg.grp.position.copy(sg.pos);
      sg.grp.lookAt(prev);
      prev = sg.pos;
    }

    // Patas: pasos procedurales + IK de dos huesos
    const stepLen = (0.42 + 0.16 * g.legs) * s;
    for (const leg of this.legs) {
      const sg = this.segs[leg.seg];
      sg.grp.updateMatrixWorld();
      const hip = leg.hip.set(leg.side * sg.r * 0.78, -sg.r * 0.15, 0);
      sg.grp.localToWorld(hip);
      const sd = tD.set(leg.side, 0, 0).transformDirection(sg.grp.matrixWorld);
      sd.y = 0; sd.normalize();
      const rest = leg.rest.copy(hip)
        .addScaledVector(sd, (0.36 + 0.14 * g.legs) * s)
        .addScaledVector(fwd, leg.front ? 0.12 * s : -0.02 * s)
        .addScaledVector(this.moveDir, sp * 0.05);
      rest.y = 0;
      if (!leg.init) { leg.footPos.copy(rest); leg.init = true; }
      const dist = Math.hypot(leg.footPos.x - rest.x, leg.footPos.z - rest.z);
      if (!leg.stepping) {
        if (dist > stepLen * 3.2) leg.footPos.copy(rest);
        else if (dist > (sp > 0.5 ? stepLen * 0.55 : 0.08 * s) && this.canStep(leg)) {
          leg.stepping = true;
          leg.st = 0;
          leg.from.copy(leg.footPos);
          leg.to.copy(rest).addScaledVector(this.moveDir, sp * 0.07);
          leg.to.y = 0;
        }
      }
      if (leg.stepping) {
        leg.st += dt / Math.max(0.07, 0.17 - sp * 0.01);
        const p = Math.min(1, leg.st), e = p * p * (3 - 2 * p);
        leg.footPos.lerpVectors(leg.from, leg.to, e);
        leg.footPos.y = Math.sin(Math.PI * p) * (0.16 + 0.08 * g.legs) * s;
        if (p >= 1) {
          leg.stepping = false;
          leg.footPos.y = 0;
          if (this.onFootstep) this.onFootstep(leg.footPos, g.legs);
        }
      }
      // IK
      const target = tE.copy(leg.footPos); target.y += leg.th * 0.6;
      const dv = tF.subVectors(target, hip);
      let d = dv.length();
      const A = leg.a, B = leg.b;
      d = Math.min(Math.max(d, 0.05), A + B - 0.002);
      dv.normalize();
      const x = (A * A - B * B + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, A * A - x * x));
      const pole = tB.copy(UP).addScaledVector(sd, 0.7);
      pole.addScaledVector(dv, -pole.dot(dv)).normalize();
      const kneeP = tD.copy(hip).addScaledVector(dv, x).addScaledVector(pole, h);
      const footP = tE.copy(hip).addScaledVector(dv, d);
      placeBone(leg.thigh, hip, kneeP, leg.th);
      placeBone(leg.shin, kneeP, footP, leg.th * 0.75);
      leg.knee.position.copy(kneeP);
      leg.foot.position.set(footP.x, Math.max(0.02, footP.y - leg.th * 0.55), footP.z);
      leg.foot.rotation.y = this.heading;
      right.set(fwd.z, 0, -fwd.x); // restaurar (tB se reutilizó)
    }

    // Alas
    if (this.wings.length) {
      const dash = this.dashing;
      const freq = dash ? 22 : sp > 0.5 ? 9 : 2.4;
      const amp = dash ? 0.85 : sp > 0.5 ? 0.38 : 0.1;
      this.wingPhase += dt * freq;
      for (const w of this.wings) {
        const fold = dash ? 0.05 : 0.55 - moveAmt * 0.35;
        w.pivot.rotation.set(0, -w.side * fold, w.side * (0.3 + Math.sin(this.wingPhase) * amp));
      }
    }

    // Destello al recibir daño / evolucionar
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 5);
    }
    const f = this.flash;
    for (const m of this.mats) m.emissive.copy(this.flashColor).multiplyScalar(f);
  }
}
