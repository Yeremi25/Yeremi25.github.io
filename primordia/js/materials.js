import * as THREE from 'three';

// Material "toon" (sombreado por bandas) para el look colorido y caricaturesco.
let grad = null;
export function gradientMap() {
  if (!grad) {
    const data = new Uint8Array([90, 160, 225, 255]);
    grad = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
    grad.minFilter = THREE.NearestFilter;
    grad.magFilter = THREE.NearestFilter;
    grad.needsUpdate = true;
  }
  return grad;
}

export function toon(color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), ...extra });
}

// Geometrías compartidas (se escalan por mesh).
export const GEO = {
  sphere: new THREE.SphereGeometry(1, 18, 14),
  ico: new THREE.IcosahedronGeometry(1, 0),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
  taper: new THREE.CylinderGeometry(0.65, 1, 1, 10),
  cone: new THREE.ConeGeometry(1, 1, 10),
  box: new THREE.BoxGeometry(1, 1, 1),
  halfSphere: new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  plane: new THREE.PlaneGeometry(1, 1),
};
