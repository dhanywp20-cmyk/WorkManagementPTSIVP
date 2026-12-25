import type * as T from 'three';
import { lumenDari } from '../../inti';
import type { Bidikan } from './bidikan-proyektor';
import { BAHAN_CAHAYA, type KonteksSinar } from './konteks-sinar';
import { bahanSinarUdara } from './sinar-udara';
import type { Kena } from './tembakan-sinar';
import { kuatUdara, volumeSinar } from './volume-sinar';

const LANGKAH_TEPI = 32, BAGI_TEPI = 12;

function buatTepi({ kasar, nyata, NX, NY, maskDari }: KonteksSinar, { p, O, arahUV, tembakUV }: Bidikan) {
  const mask = !!p.maskBidang;
  const ujiMask = mask ? maskDari().uji.map(f => f([O.x, O.y, O.z])) : [];
  const dalamMask = (u: number, v: number) => { const d = arahUV(u - 0.5, v - 0.5); return ujiMask.some(f => f(d.x, d.y, d.z)); };
  const titikTepi = (u: number, v: number): Kena | null => {
    if (!mask || dalamMask(u, v)) return tembakUV(u, v);
    const di = (s: number): [number, number] => [u + (0.5 - u) * s, v + (0.5 - v) * s];
    let luar = 0, dalam = -1;
    for (let n = 1; n <= LANGKAH_TEPI && dalam < 0; n++) { const s = n / LANGKAH_TEPI; if (dalamMask(...di(s))) dalam = s; else luar = s; }
    if (dalam < 0) return null;
    for (let n = 0; n < BAGI_TEPI; n++) { const s = (luar + dalam) / 2; if (dalamMask(...di(s))) dalam = s; else luar = s; }
    return tembakUV(...di(dalam));
  };
  const K_TEPI = mask ? (kasar ? 3 : 2) : 1, nU = (NX - 1) * K_TEPI, nV = (NY - 1) * K_TEPI;
  const deret = (n: number, f: (k: number) => Kena | null) => Array.from({ length: n }, (_, k) => f(k));
  const tepi: (Kena | null)[] = nyata ? [] : [...deret(nU, i => titikTepi(i / nU, 0)), ...deret(nV, j => titikTepi(1, j / nV)),
    ...deret(nU, i => titikTepi((nU - i) / nU, 1)), ...deret(nV, j => titikTepi(0, (nV - j) / nV))];
  return { tepi, dalamMask };
}

function gambarPita({ m }: KonteksSinar, pita: number[], warnaTepi: T.Color) {
  if (!pita.length) return;
  const { THREE, grupBantu } = m;
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pita, 3));
  const garisTepi = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ ...BAHAN_CAHAYA, color: warnaTepi, opacity: 0.95, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  garisTepi.renderOrder = 3; grupBantu.add(garisTepi);
}

function gambarSelubung({ m, nyata, bahanKerucut }: KonteksSinar, kerucut: number[], alfa: number[]) {
  if (!kerucut.length) return;
  const { THREE, grupBantu } = m;
  const g3 = new THREE.BufferGeometry();
  g3.setAttribute('position', new THREE.Float32BufferAttribute(kerucut, 3)); g3.setAttribute(nyata ? 'warnaSinar' : 'color', new THREE.Float32BufferAttribute(alfa, 4));
  if (nyata) g3.computeVertexNormals();
  const kerucutSinar = new THREE.Mesh(g3, nyata ? bahanSinarUdara(THREE) : bahanKerucut);
  kerucutSinar.renderOrder = 2; grupBantu.add(kerucutSinar);
}

export function gambarKerucut(k: KonteksSinar, b: Bidikan, warna: T.Color, warnaTepi: T.Color) {
  const { m, nyata, NX, NY, redam } = k;
  const { THREE, grupBantu } = m;
  const { p, sn, O, ujung, kena, Lp: { w1 } } = b;
  const mask = !!p.maskBidang;
  const { tepi, dalamMask } = buatTepi(k, b);
  const lebarGaris = Math.min(0.03, Math.max(0.01, sn.jarak * w1 * 0.003));
  const keLensa = (P: T.Vector3) => O.clone().sub(P).normalize();
  const pita: number[] = [], kerucut: number[] = [], alfa: number[] = [];
  for (let i = 0; i < tepi.length; i++) {
    const A = tepi[i], B = tepi[(i + 1) % tepi.length];
    if (!A || !B) continue;
    if (!nyata && A.p.distanceTo(B.p) < Math.max(0.6, A.p.distanceTo(O) * w1 * 0.4)) {
      const n = new THREE.Vector3().addVectors(A.n ?? keLensa(A.p), B.n ?? keLensa(B.p)).normalize();
      const s = new THREE.Vector3().crossVectors(n, B.p.clone().sub(A.p)).normalize().multiplyScalar(lebarGaris / 2);
      const a0 = A.p.clone().sub(s), a1 = A.p.clone().add(s), b0 = B.p.clone().sub(s), b1 = B.p.clone().add(s);
      for (const v of [a0, b0, b1, a0, b1, a1]) pita.push(v.x, v.y, v.z);
    }
    kerucut.push(ujung.x, ujung.y, ujung.z, A.p.x, A.p.y, A.p.z, B.p.x, B.p.y, B.p.z);
    alfa.push(warnaTepi.r, warnaTepi.g, warnaTepi.b, 0.45 * redam, warna.r, warna.g, warna.b, 0.08 * redam, warna.r, warna.g, warna.b, 0.08 * redam);
  }
  if (nyata && p.konten !== 'mati') {
    const terlihat = (s: number) => !mask || dalamMask((s % NX) / (NX - 1), Math.floor(s / NX) / (NY - 1));
    const v = volumeSinar([ujung.x, ujung.y, ujung.z],
      kena.map((P, s) => (P && terlihat(s) ? [P.x, P.y, P.z] : null)), NX, NY, kuatUdara(lumenDari(p)));
    kerucut.push(...v.pos); alfa.push(...v.warna);
  }
  gambarPita(k, pita, warnaTepi);
  gambarSelubung(k, kerucut, alfa);
  const kilau = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), new THREE.MeshBasicMaterial({ ...BAHAN_CAHAYA, color: 0xfffbeb, blending: THREE.AdditiveBlending, opacity: 0.95 }));
  kilau.position.copy(ujung); grupBantu.add(kilau);
}
