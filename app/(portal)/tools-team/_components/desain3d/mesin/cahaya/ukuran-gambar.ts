import type * as T from 'three';
import { f, fTetap } from '../../../bersama/Ui';
import { hasilPanasonic, lumenGambarDari, rollDari, ukuranTampak, uvAsli, uvTampil } from '../../inti';
import type { Bidikan } from './bidikan-proyektor';
import { quadKe } from './jala-cahaya';
import type { KonteksSinar, TeksBidang } from './konteks-sinar';

function bidangTulisan({ NX, NY, tembakRinci, tembakTeks }: KonteksSinar, { O, Lp, arahUV }: Bidikan) {
  const gu = (i: number) => i / (NX - 1), gv = (j: number) => j / (NY - 1), { w1 } = Lp;
  const teksPos: number[] = [], teksUv: number[] = [];
  const kt: (T.Vector3 | null)[] = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) kt.push(tembakRinci(O, arahUV(gu(i) - 0.5, gv(j) - 0.5), tembakTeks())?.p ?? null);
  const quadTeks = quadKe(teksPos, teksUv);
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const [A, B, C, Dd] = [kt[j * NX + i], kt[j * NX + i + 1], kt[(j + 1) * NX + i + 1], kt[(j + 1) * NX + i]];
    if (!A || !B || !C || !Dd) continue;
    quadTeks(A, B, C, Dd, (((A.distanceTo(O) + C.distanceTo(O)) / 2) * w1 / (NX - 1)) * 6 + 0.05, gu(i), gv(j), gu(i + 1), gv(j + 1));
  }
  if (Lp.putar) for (let i = 0; i < teksUv.length; i += 2) [teksUv[i], teksUv[i + 1]] = uvTampil(Lp.putar, teksUv[i], teksUv[i + 1]);
  return { teksPos, teksUv, tengah: kt[Math.floor(NY / 2) * NX + Math.floor(NX / 2)] };
}

export function ukurGambar(k: KonteksSinar, b: Bidikan): { lebar: number; tinggi: number; teks: TeksBidang | null } {
  const { NX, NY, menyeret, tembakRinci, tembakTeks } = k;
  const { benda, ruang, teksSinar } = k.k;
  const { p, sn, kj, Lp, O, D, kena, arahUV } = b;
  const { w1, h1 } = Lp;
  const tulisan = teksSinar && !menyeret ? bidangTulisan(k, b) : null;
  const tengah = tulisan?.tengah ?? kena[Math.floor(NY / 2) * NX + Math.floor(NX / 2)];
  const jarakSumbu = sn.layar ? sn.jarak + kj : tengah ? Math.max(0, tengah.clone().sub(O).dot(D)) : sn.jarak + kj;
  const ukuran = { lebar: jarakSumbu * w1, tinggi: jarakSumbu * h1 };
  if (!tulisan) return { ...ukuran, teks: null };

  const hp = hasilPanasonic(p, benda, ruang);
  const Ltulis = hp.L ?? Math.max(0, jarakSumbu - kj);
  const ukurTulis = hp.L !== null ? hp
    : { lebar: jarakSumbu * w1, tinggi: jarakSumbu * h1, diagonalInci: Math.hypot(jarakSumbu * w1, jarakSumbu * h1) / 0.0254, lux: null };
  const E0 = lumenGambarDari(p) / (w1 * h1), ut = ukuranTampak(p, ukurTulis.lebar, ukurTulis.tinggi), roll = rollDari(p);
  const luxDi = (u: number, v: number) => {
    const r = arahUV(u, v).clone(), t = tembakRinci(O, r, tembakTeks());
    if (!t) return null;
    const d = t.p.distanceTo(O), cosA = Math.max(0.2, r.dot(D)), cosT = t.n ? Math.abs(r.dot(t.n)) : 1;
    return (E0 * cosT) / (cosA ** 3 * d * d);
  };
  return {
    ...ukuran,
    teks: {
      info: [p.nama, `L (lensa → ${hp.sasaran?.nama ?? 'bidang'}) ${fTetap(Ltulis)} m`,
        `Gambar ${fTetap(ut.lebar)} × ${fTetap(ut.tinggi)} m (${fTetap(ukurTulis.diagonalInci, 2)}")${roll ? ` · putar ${f(roll, 0)}°` : ''}`,
        `Pusat ${f(ukurTulis.lux ?? luxDi(0, 0) ?? E0 / (jarakSumbu * jarakSumbu), 0)} lx · ${f(lumenGambarDari(p), 0)} lm`],
      lux: ([[-0.48, 0.47], [0.48, 0.47], [-0.48, -0.47], [0.48, -0.47]] as const).map(([x, y]) => luxDi(...uvAsli(Lp.putar, x, y))),
      pos: tulisan.teksPos, uv: tulisan.teksUv,
    },
  };
}
