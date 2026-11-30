import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────
//  ÁRBOL DE EVOLUCIÓN
//  Cada mutación pertenece a una LÍNEA. Cambia el cuerpo (genoma)
//  y las habilidades (stats). Algunas requieren mutaciones previas.
// ─────────────────────────────────────────────────────────────

export const BRANCHES = {
  alado:      { name: 'Alado',      color: '#5fd3ff', icon: '🪶' },
  depredador: { name: 'Depredador', color: '#ff4f6d', icon: '🦷' },
  coloso:     { name: 'Coloso',     color: '#ffb238', icon: '🦶' },
  neutral:    { name: 'Adaptación', color: '#b4f06a', icon: '🧬' },
};

const has = (t, id) => t.includes(id);

export const MUTATIONS = [
  // ── Línea ALADA: velocidad y movilidad ──
  { id: 'membranas', branch: 'alado', name: 'Membranas', icon: '🪶',
    desc: 'Te brotan pequeñas alas.', bonus: '+15% velocidad · dash recarga 25% más rápido',
    req: g => g.wings === 0,
    apply: (s, g) => { g.wings = 1; s.speed *= 1.15; s.dashCd *= 0.75; } },
  { id: 'alas', branch: 'alado', name: 'Alas plenas', icon: '🦅',
    desc: 'Tus alas crecen enormes.', bonus: 'Dash 40% más largo · +10% velocidad',
    req: g => g.wings === 1,
    apply: (s, g) => { g.wings = 2; s.dashTime *= 1.4; s.speed *= 1.1; } },
  { id: 'vendaval', branch: 'alado', name: 'Vendaval', icon: '🌪️',
    desc: 'Cada aleteo es una ráfaga.', bonus: 'Tu dash daña (15) y empuja todo lo que atraviesa',
    req: (g, s, t) => g.wings >= 2 && !has(t, 'vendaval'),
    apply: s => { s.dashDmg += 15; s.dashKnock += 9; } },
  { id: 'huesos', branch: 'alado', name: 'Huesos huecos', icon: '🦴',
    desc: 'Tu esqueleto se aligera.', bonus: '+12% velocidad · +15% velocidad de ataque',
    req: (g, s, t) => g.wings >= 1 && !has(t, 'huesos'),
    apply: (s, g) => { s.speed *= 1.12; s.atkCd *= 0.85; g.size *= 0.95; } },

  // ── Línea DEPREDADORA: daño ──
  { id: 'garras', branch: 'depredador', name: 'Garras', icon: '🐾',
    desc: 'Uñas afiladas en las patas delanteras.', bonus: '+35% daño',
    req: g => g.claws === 0,
    apply: (s, g) => { g.claws = 1; s.dmg *= 1.35; } },
  { id: 'hoz', branch: 'depredador', name: 'Garras de hoz', icon: '🗡️',
    desc: 'Tus garras se curvan como guadañas.', bonus: '+25% daño · ataque más amplio',
    req: g => g.claws === 1,
    apply: (s, g) => { g.claws = 2; s.dmg *= 1.25; s.arc *= 1.35; } },
  { id: 'mandibula', branch: 'depredador', name: 'Mandíbula feroz', icon: '🦷',
    desc: 'Quijada enorme llena de colmillos.', bonus: '+0.5 alcance · cada mordida te cura 2',
    req: g => g.jaw === 0,
    apply: (s, g) => { g.jaw = 1; s.range += 0.5; s.lifesteal += 2; } },
  { id: 'frenesi', branch: 'depredador', name: 'Frenesí', icon: '🩸',
    desc: 'Despierta tu instinto asesino.', bonus: '+30% velocidad de ataque · 15% de crítico',
    req: (g, s, t) => (g.claws >= 1 || g.jaw >= 1) && !has(t, 'frenesi'),
    apply: s => { s.atkCd *= 0.7; s.crit += 0.15; } },

  // ── Línea COLOSA: aguante y fuerza ──
  { id: 'patas', branch: 'coloso', name: 'Patas fuertes', icon: '🦵',
    desc: 'Patas gruesas que te levantan del suelo.', bonus: '+30 vida máx. · empujas más fuerte',
    req: g => g.legs === 0,
    apply: (s, g) => { g.legs = 1; s.maxHp += 30; s.knock *= 1.6; g.size *= 1.08; } },
  { id: 'lomo', branch: 'coloso', name: 'Lomo encorvado', icon: '🐢',
    desc: 'Te encorvas y tu espalda se ensancha.', bonus: 'Recibes 25% menos daño',
    req: g => g.hunch === 0 && g.legs >= 1,
    apply: (s, g) => { g.hunch = 1; s.armor = 1 - (1 - s.armor) * 0.75; g.size *= 1.08; } },
  { id: 'espinas', branch: 'coloso', name: 'Coraza de espinas', icon: '🦔',
    desc: 'Te salen púas en el lomo.', bonus: 'Quien te golpea recibe 12 de daño',
    req: g => g.spikes === 0,
    apply: (s, g) => { g.spikes = 1; s.thorns += 12; } },
  { id: 'cuernos', branch: 'coloso', name: 'Cuernos', icon: '🐏',
    desc: 'Cuernos duros brotan de tu cráneo.', bonus: 'Tu dash embiste: 18 de daño',
    req: g => g.horns === 0 && g.legs >= 1,
    apply: (s, g) => { g.horns = 1; s.dashDmg += 18; s.dashKnock += 6; } },
  { id: 'titan', branch: 'coloso', name: 'Patas titánicas', icon: '🦣',
    desc: 'Patas de titán. La tierra tiembla.', bonus: '+40 vida máx. · pisotón al terminar el dash (20 de daño en área)',
    req: g => g.legs === 1 && g.hunch >= 1,
    apply: (s, g) => { g.legs = 2; s.maxHp += 40; s.stomp += 20; g.size *= 1.1; s.speed *= 0.95; } },

  // ── Neutral (si no queda nada en una línea) ──
  { id: 'metabolismo', branch: 'neutral', name: 'Metabolismo', icon: '🧬', repeat: true,
    desc: 'Tu cuerpo se vuelve más resistente.', bonus: '+20 vida máx. · te curas 30',
    req: () => true,
    apply: s => { s.maxHp += 20; }, heal: 30 },
];

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Ofrece una carta por línea → el jugador "elige su camino".
export function pickMutations(genome, stats, taken) {
  const out = [];
  for (const b of ['alado', 'depredador', 'coloso']) {
    const opts = MUTATIONS.filter(m => m.branch === b && !taken.includes(m.id) && m.req(genome, stats, taken));
    if (opts.length) out.push(opts[(Math.random() * opts.length) | 0]);
  }
  while (out.length < 3) out.push(MUTATIONS.find(m => m.id === 'metabolismo'));
  return shuffle(out);
}

// Nombre de la forma según la línea dominante.
export function formName(c) {
  const a = c.alado, d = c.depredador, k = c.coloso;
  if (a + d + k === 0) return 'Lagarto';
  if (a >= 2 && d >= 2 && k >= 2) return 'Primordial';
  if (a >= 2 && d >= 2) return 'Grifo';
  if (a >= 2 && k >= 2) return 'Quimera';
  if (d >= 2 && k >= 2) return 'Tirano';
  const top = Math.max(a, d, k);
  if (top === a) return a >= 3 ? 'Wyvern' : 'Dracolino';
  if (top === d) return d >= 3 ? 'Desgarrador' : 'Raptor';
  return k >= 3 ? 'Behemot' : 'Bruto';
}

// El color de la piel se tiñe según tus líneas.
const BASE = new THREE.Color('#46d68c');
const TINT = {
  alado:      { skin: new THREE.Color('#4aa8ff'), accent: new THREE.Color('#c9f6ff') },
  depredador: { skin: new THREE.Color('#e8465f'), accent: new THREE.Color('#ffe066') },
  coloso:     { skin: new THREE.Color('#d98a2e'), accent: new THREE.Color('#fff1c1') },
};
export function tintGenome(g, c) {
  const order = ['alado', 'depredador', 'coloso'].sort((a, b) => c[b] - c[a]);
  const tot = c.alado + c.depredador + c.coloso;
  const skin = BASE.clone();
  const acc = new THREE.Color('#ffd166');
  if (tot > 0) {
    // La piel toma el color de tu línea dominante; el detalle, el de la segunda.
    const main = order[0], second = order[1];
    skin.lerp(TINT[main].skin, Math.min(0.9, c[main] / (c[main] + 1)));
    if (c[second] > 0) {
      skin.lerp(TINT[second].skin, 0.15 * c[second] / c[main]);
      acc.copy(TINT[second].skin).lerp(new THREE.Color('#ffffff'), 0.25);
    } else acc.copy(TINT[main].accent);
  }
  g.color = '#' + skin.getHexString();
  g.accent = '#' + acc.getHexString();
  g.belly = '#' + skin.clone().lerp(new THREE.Color('#fff6d0'), 0.65).getHexString();
  g.wingColor = '#' + skin.clone().lerp(new THREE.Color('#bdf4ff'), 0.55).getHexString();
}
