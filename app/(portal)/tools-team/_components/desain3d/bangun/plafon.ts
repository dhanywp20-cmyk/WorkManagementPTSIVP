import type * as T from 'three';
import { bidangTanpaBukaan, bukaanPlafon, daftarRuang, garisModul, modulPlafon, potongRuas, type Benda, type Persegi, type Ruang, TINGGI_SIRIP } from '../inti';

const TINGGI_PLENUM = 0.5;
const LEBAR_BINGKAI = 0.025;

type Batang = { x: number; y: number; z: number; sx: number; sy: number; sz: number };

export function buangPlafon(grup: T.Group) {
  grup.traverse(o => {
    const m = o as T.Mesh;
    m.geometry?.dispose();
    for (const b of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) b.dispose();
  });
  grup.clear();
}

export function bangunPlafon(THREE: typeof T, grup: T.Group, ruang: Ruang, benda: Benda[]) {
  buangPlafon(grup);
  const model = ruang.modelPlafon;
  if (!model) return;
  const cell = model.jenis === 'cell', modul = modulPlafon(model), semuaBukaan = bukaanPlafon(benda, ruang);
  const bidang = new THREE.MeshStandardMaterial({ color: model.jenis === 'grid' ? 0xe9e7e1 : 0xf6f6f4, roughness: 0.95, emissive: 0x5c5c58, side: THREE.FrontSide });
  const rangka = new THREE.MeshStandardMaterial({ color: cell ? 0xd9dde3 : 0xffffff, roughness: cell ? 0.45 : 0.6, metalness: cell ? 0.35 : 0.05, emissive: cell ? 0x2a2c30 : 0x5c5c58 });
  const plenum = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 1, side: THREE.BackSide });
  const satuan = new THREE.BoxGeometry(1, 1, 1);
  const tinggiRangka = cell ? TINGGI_SIRIP : 0.012, tebalRangka = cell ? 0.012 : 0.024;

  daftarRuang(ruang).forEach((k, i) => {
    const g = new THREE.Group();
    g.name = `plafon-${i}`; g.userData.t = k.t;
    const bukaan = semuaBukaan[i] ?? [], batang: Batang[] = [];
    const ruangGelap = (p: Persegi) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(p.x1 - p.x0, TINGGI_PLENUM, p.z1 - p.z0), plenum);
      o.position.set((p.x0 + p.x1) / 2, k.t + TINGGI_PLENUM / 2, (p.z0 + p.z1) / 2); g.add(o);
    };
    if (cell) ruangGelap({ x0: k.x0, x1: k.x0 + k.p, z0: 0, z1: k.l });
    else {
      for (const p of bidangTanpaBukaan({ x0: k.x0, x1: k.x0 + k.p, z0: 0, z1: k.l }, bukaan)) {
        const o = new THREE.Mesh(new THREE.PlaneGeometry(p.x1 - p.x0, p.z1 - p.z0), bidang);
        o.rotation.x = Math.PI / 2; o.position.set((p.x0 + p.x1) / 2, k.t, (p.z0 + p.z1) / 2); g.add(o);
      }
      bukaan.forEach(ruangGelap);
    }
    const y = k.t - tinggiRangka / 2;
    if (modul) {
      for (const z of garisModul(k.l, modul.mz)) {
        const celah = bukaan.filter(h => z > h.z0 && z < h.z1).map((h): [number, number] => [h.x0, h.x1]);
        for (const [a, b] of potongRuas(k.x0, k.x0 + k.p, celah)) batang.push({ x: (a + b) / 2, y, z, sx: b - a, sy: tinggiRangka, sz: tebalRangka });
      }
      for (const xl of garisModul(k.p, modul.mx)) {
        const x = k.x0 + xl, celah = bukaan.filter(h => x > h.x0 && x < h.x1).map((h): [number, number] => [h.z0, h.z1]);
        for (const [a, b] of potongRuas(0, k.l, celah)) batang.push({ x, y, z: (a + b) / 2, sx: tebalRangka, sy: tinggiRangka, sz: b - a });
      }
      const s = 0.02;
      batang.push(
        { x: k.x0 + k.p / 2, y, z: s / 2, sx: k.p, sy: tinggiRangka, sz: s }, { x: k.x0 + k.p / 2, y, z: k.l - s / 2, sx: k.p, sy: tinggiRangka, sz: s },
        { x: k.x0 + s / 2, y, z: k.l / 2, sx: s, sy: tinggiRangka, sz: k.l }, { x: k.x0 + k.p - s / 2, y, z: k.l / 2, sx: s, sy: tinggiRangka, sz: k.l },
      );
    }
    const tb = cell ? TINGGI_SIRIP : 0.02, yb = k.t - tb / 2, l = LEBAR_BINGKAI;
    for (const h of bukaan) {
      const w = h.x1 - h.x0, d = h.z1 - h.z0, cx = (h.x0 + h.x1) / 2, cz = (h.z0 + h.z1) / 2;
      batang.push(
        { x: cx, y: yb, z: h.z0 - l / 2, sx: w + 2 * l, sy: tb, sz: l }, { x: cx, y: yb, z: h.z1 + l / 2, sx: w + 2 * l, sy: tb, sz: l },
        { x: h.x0 - l / 2, y: yb, z: cz, sx: l, sy: tb, sz: d }, { x: h.x1 + l / 2, y: yb, z: cz, sx: l, sy: tb, sz: d },
      );
    }
    if (batang.length) {
      const im = new THREE.InstancedMesh(satuan, rangka, batang.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion();
      batang.forEach((b, j) => im.setMatrixAt(j, mx.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.sx, b.sy, b.sz))));
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
      g.add(im);
    }
    grup.add(g);
  });
}

export function aturTampakPlafon(grup: T.Group, kamera: T.Camera) {
  for (const g of grup.children) g.visible = kamera.position.y < (g.userData.t as number) - 0.01;
}
