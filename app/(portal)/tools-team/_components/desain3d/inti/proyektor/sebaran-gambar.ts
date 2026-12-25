import { arahSinar, lensaDari } from './blending';
import type { Benda, Kotak, Titik } from '../tipe';

export type SisiRuang = 'depan' | 'belakang' | 'kiri' | 'kanan' | 'lantai' | 'plafon';
export const NAMA_SISI: Record<SisiRuang, string> = {
  depan: 'Dinding depan', belakang: 'Dinding belakang', kiri: 'Dinding kiri', kanan: 'Dinding kanan', lantai: 'Lantai', plafon: 'Plafon',
};

export function kenaKotak(O: Titik, d: Titik, k: Kotak): { sisi: SisiRuang; titik: Titik } | null {
  const jarak = (o: number, a: number, min: number, maks: number) => (a < -1e-9 ? (min - o) / a : a > 1e-9 ? (maks - o) / a : Infinity);
  const calon: [number, SisiRuang][] = [
    [jarak(O[0], d[0], k.x0, k.x0 + k.p), d[0] < 0 ? 'kiri' : 'kanan'],
    [jarak(O[2], d[2], 0, k.l), d[2] < 0 ? 'depan' : 'belakang'],
    [jarak(O[1], d[1], 0, k.t), d[1] < 0 ? 'lantai' : 'plafon'],
  ];
  const pilih = calon.filter(([s]) => s > 1e-6 && Number.isFinite(s)).sort((a, b) => a[0] - b[0])[0];
  if (!pilih) return null;
  const [s, sisi] = pilih;
  return { sisi, titik: [O[0] + d[0] * s, O[1] + d[1] * s, O[2] + d[2] * s] };
}

export interface PorsiGambar { sisi: SisiRuang; nama: string; porsi: number }

export function sebaranGambar(p: Benda, k: Kotak, N = 24): PorsiGambar[] {
  const L = lensaDari(p), n = new Map<SisiRuang, number>();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const h = kenaKotak(L.O, arahSinar(L, (i + 0.5) / N - 0.5, (j + 0.5) / N - 0.5), k);
    if (h) n.set(h.sisi, (n.get(h.sisi) ?? 0) + 1);
  }
  return [...n].map(([sisi, c]) => ({ sisi, nama: NAMA_SISI[sisi], porsi: c / (N * N) })).sort((a, b) => b.porsi - a.porsi);
}

export function sisiTembak(p: Benda, k: Kotak): SisiRuang | null {
  const L = lensaDari(p);
  return kenaKotak(L.O, L.D, k)?.sisi ?? null;
}

export function titikGambar(p: Benda, k: Kotak, N = 7): Titik[] {
  const L = lensaDari(p), hasil: Titik[] = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const h = kenaKotak(L.O, arahSinar(L, i / (N - 1) - 0.5, j / (N - 1) - 0.5), k);
    if (h) hasil.push(h.titik);
  }
  return hasil;
}

export function teksSebaran(s: PorsiGambar[], utama: SisiRuang | null = null, batas = 0.03): string {
  const ada = s.filter(x => x.porsi >= batas).sort((a, b) => Number(b.sisi === utama) - Number(a.sisi === utama) || b.porsi - a.porsi);
  if (ada.length < 2) return '';
  return ada.map(x => `${x.nama} ${Math.round(x.porsi * 100)}%`).join(' · ');
}

export function catatanSebaran(s: PorsiGambar[], utama: SisiRuang | null = s[0]?.sisi ?? null, batas = 0.03): string {
  const ada = s.filter(x => x.porsi >= batas && x.sisi !== utama);
  if (!ada.length) return '';
  const sisi = new Set(ada.map(x => x.sisi)), datar = utama === 'lantai' || utama === 'plafon';
  const bagian = [sisi.has('lantai') && utama !== 'lantai' && 'bagian bawah gambar jatuh ke lantai', sisi.has('plafon') && utama !== 'plafon' && 'bagian atas gambar jatuh ke plafon',
    ada.some(x => x.sisi !== 'lantai' && x.sisi !== 'plafon') && (datar ? 'tepi gambar naik ke dinding' : 'sisi gambar melewati sudut ke dinding sebelah')].filter(Boolean);
  const teks = bagian.join(', ');
  return teks ? `${teks[0].toUpperCase()}${teks.slice(1)} - cahayanya tetap ada di permukaan itu, bukan hilang. Konten yang jatuh di sana ikut terpotong di garis sudut.` : '';
}

export interface KelompokGambar { kunci: string; nama: string; anggota: Benda[]; titik: Titik[]; arah: Titik }

export function kelompokGambar(proyektor: Benda[], kotakDari: (p: Benda) => { k: Kotak; i: number }, layarDari: (p: Benda) => Benda | null): KelompokGambar[] {
  const peta = new Map<string, KelompokGambar>();
  for (const p of proyektor) {
    const { k, i } = kotakDari(p), lyr = layarDari(p), utama = sisiTembak(p, k);
    if (!lyr && !utama) continue;
    const kunci = lyr ? `layar|${lyr.id}` : `${i}|${utama}`;
    const nama = lyr ? lyr.nama : `${NAMA_SISI[utama!]}${i > 0 ? ` (ruang ${i + 1})` : ''}`;
    const L = lensaDari(p), g = peta.get(kunci) ?? { kunci, nama, anggota: [], titik: [], arah: [0, 0, 0] as Titik };
    g.anggota.push(p); g.titik.push(...titikGambar(p, k));
    g.arah = [g.arah[0] - L.D[0], g.arah[1] - L.D[1], g.arah[2] - L.D[2]];
    peta.set(kunci, g);
  }
  return [...peta.values()].map(g => {
    const n = Math.hypot(...g.arah) || 1, a: Titik = [g.arah[0] / n, g.arah[1] / n, g.arah[2] / n];
    if (Math.abs(a[1]) > 0.7) return { ...g, arah: [a[0] * 0.05, Math.sign(a[1]), a[2] * 0.05 + 0.002] as Titik };
    const m = Math.hypot(a[0], a[2]) || 1;
    return { ...g, arah: [a[0] / m, 0.35, a[2] / m] as Titik };
  });
}
