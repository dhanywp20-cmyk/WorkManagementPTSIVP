import type * as T from 'three';

const DI_BIDANG = 1;
const sisi = (v: number) => (Math.abs(v) < DI_BIDANG ? [0] : [v, -v]);

export function lingkunganSimetris(THREE: typeof T, asli: T.Scene): T.Scene {
  const hasil = new THREE.Scene();
  for (const o of asli.children) {
    const bahan = (o as T.Mesh).isMesh ? (o as T.Mesh).material as T.Material & { isMeshStandardMaterial?: boolean } : null;
    const cangkang = bahan?.side === THREE.BackSide;
    if (bahan?.isMeshStandardMaterial && !cangkang) continue;
    const xs = sisi(o.position.x), zs = sisi(o.position.z), bagian = 1 / (xs.length * zs.length);
    for (const x of xs) for (const z of zs) {
      const c = o.clone();
      c.position.set(x, o.position.y, z);
      if (cangkang) { c.scale.x += 2 * Math.abs(o.position.x - x); c.scale.z += 2 * Math.abs(o.position.z - z); }
      c.rotation.y = xs.length === 2 && zs.length === 2 ? o.rotation.y * Math.sign(x * o.position.x) * Math.sign(z * o.position.z) : 0;
      const lampu = c as T.PointLight;
      if (lampu.isLight) lampu.intensity *= bagian;
      const k = c as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
      if (k.isMesh && k.material.isMeshBasicMaterial && bagian < 1) { k.material = k.material.clone(); k.material.color.multiplyScalar(bagian); }
      hasil.add(c);
    }
  }
  return hasil;
}

export function buangAdegan(s: T.Object3D) {
  s.traverse(o => {
    const m = o as T.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const b of Array.isArray(m.material) ? m.material : [m.material]) b.dispose();
  });
}
