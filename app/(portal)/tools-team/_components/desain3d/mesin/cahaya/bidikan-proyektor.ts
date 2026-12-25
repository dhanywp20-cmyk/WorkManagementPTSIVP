import type * as T from 'three';
import { arahSinar, koreksiJarakDari, lensaDari, sinarProyektor, type Benda, type Titik } from '../../inti';
import { buatPenembak } from '../penembak';
import type { DataBlend } from './blending';
import type { KonteksSinar } from './konteks-sinar';
import type { Kena } from './tembakan-sinar';

export function bidikProyektor(k: KonteksSinar, p: Benda) {
  const { m, NX, NY, tembakRinci } = k;
  const { THREE } = m;
  const { benda, ruang } = k.k;
  const sn = sinarProyektor(p, benda, ruang);
  const kj = koreksiJarakDari(p);
  const Lp = lensaDari(p), O = new THREE.Vector3(...Lp.O), ujung = new THREE.Vector3(...sn.asal);
  const sendiri = m.cache.get(p.id)?.obj;
  const sasaran = [...m.grupRuang.children, ...m.grupBenda.children.filter(o => o !== sendiri && !o.userData.sorot)];
  const tembakIni = buatPenembak(THREE, sasaran);
  const D = new THREE.Vector3(...Lp.D), kanan = new THREE.Vector3(...Lp.kanan), atas = new THREE.Vector3(...Lp.atas), { w1, h1, gH, gV } = Lp;
  const arah = new THREE.Vector3();
  const arahUV = (u: number, v: number) => arah.copy(D).addScaledVector(kanan, (u + gH) * w1).addScaledVector(atas, (v + gV) * h1).normalize();
  const ingat = new Map<number, Kena | null>();
  const tembakUV = (u: number, v: number) => {
    const kunci = Math.round(u * 1e7) * 1e8 + Math.round(v * 1e7);
    let h = ingat.get(kunci);
    if (h === undefined) { h = tembakRinci(O, arahUV(u - 0.5, v - 0.5), tembakIni); ingat.set(kunci, h); }
    return h;
  };
  const kena: (T.Vector3 | null)[] = [], kenaId: (string | null)[] = [], rinci: (Kena | null)[] = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const t = tembakUV(i / (NX - 1), j / (NY - 1));
    kena.push(t?.p ?? null); kenaId.push(t?.id ?? null); rinci.push(t);
  }
  const zona: number[] = [], zonaN: number[] = [], zonaMesh: string[] = [];
  const keZona = (t: Kena[], mesh: string) => {
    for (const x of t) { const n = x.n ?? O.clone().sub(x.p).normalize(); zona.push(x.p.x, x.p.y, x.p.z); zonaN.push(n.x, n.y, n.z); }
    zonaMesh.push(mesh);
  };

  return {
    p, sn, kj, Lp, O, D, ujung, sasaran, tembakIni, arahUV, tembakUV,
    kena, kenaId, rinci, zona, zonaN, zonaMesh, keZona,
  };
}

export type Bidikan = ReturnType<typeof bidikProyektor>;

export function dataBlendingDari({ m, kasar, tembakRinci, diBidang }: KonteksSinar, b: Bidikan): DataBlend {
  const { p, O, tembakIni, zona, zonaN, zonaMesh } = b;
  const arah = new m.THREE.Vector3();
  const L = lensaDari(p), NB = kasar ? 31 : 81, NV = kasar ? 21 : 49;
  const sampel = (u: number, v: number): Titik | null => {
    const h = tembakRinci(O, arah.set(...arahSinar(L, u, v)), tembakIni);
    return h && (!p.maskBidang || diBidang(h.id)) ? [h.p.x, h.p.y, h.p.z] : null;
  };
  return {
    p, L, O, tembak: tembakIni, zona, zonaN, zonaMesh,
    baris: Array.from({ length: NB }, (_, i) => sampel(i / (NB - 1) - 0.5, 0)),
    kolom: Array.from({ length: NV }, (_, j) => sampel(0, j / (NV - 1) - 0.5)),
  };
}
