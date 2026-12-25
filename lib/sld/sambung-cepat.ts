import { idBaru, kabelBaru } from './dok';
import { hurufPerangkat, kotakTampak } from './gambar/geometri';
import { letakLabel } from './gambar/lembar-1';
import { areaDok, type DokSLD, type Kabel, MAKS_KABEL, MAKS_PERANGKAT, type Perangkat, type Titik } from './tipe';


export type Arah = 'atas' | 'bawah' | 'kiri' | 'kanan';
export const JARAK_CEPAT = 14;

export function areaPerangkat(p: Perangkat, d: Pick<DokSLD, 'huruf'>) {
  const l = letakLabel(p, hurufPerangkat(p, d)), k = kotakTampak(p), lx = l.kanan ? l.x - l.w - 0.5 : l.x - 0.5;
  const x = Math.min(k.x, lx), y = Math.min(k.y, l.atas), x2 = Math.max(k.x + k.w, lx + l.w + 1), y2 = Math.max(k.y + k.h, l.atas + l.h + 0.5);
  return { x, y, w: x2 - x, h: y2 - y };
}

export const sudahTersambung = (d: DokSLD, a: string, b: string) =>
  d.kabel.some(c => (c.dari.p === a && c.ke.p === b) || (c.dari.p === b && c.ke.p === a));

const tengah = (p: Perangkat) => { const k = kotakTampak(p); return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; };

export type CaraSambung = 'rantai' | 'bintang';

export function hubungkanBanyak(d: DokSLD, ids: string[], cara: CaraSambung, isi: Partial<Kabel> = {}): { dok: DokSLD; kabel: string[]; dilewati: number } {
  const per = ids.map(id => d.perangkat.find(p => p.id === id)).filter((p): p is Perangkat => !!p);
  if (per.length < 2) return { dok: d, kabel: [], dilewati: 0 };
  let pasangan: [Perangkat, Perangkat][];
  if (cara === 'bintang') pasangan = per.slice(1).map(p => [per[0], p]);
  else {
    const t = per.map(tengah), xs = t.map(v => v.x), ys = t.map(v => v.y);
    const mendatar = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
    const urut = per.map((p, i) => ({ p, c: t[i] })).sort((a, b) => (mendatar ? a.c.x - b.c.x || a.c.y - b.c.y : a.c.y - b.c.y || a.c.x - b.c.x)).map(o => o.p);
    pasangan = urut.slice(1).map((p, i) => [urut[i], p]);
  }
  const baru: Kabel[] = [];
  let dilewati = 0;
  for (const [a, b] of pasangan) {
    if (sudahTersambung(d, a.id, b.id)) { dilewati++; continue; }
    if (d.kabel.length + baru.length >= MAKS_KABEL) { dilewati++; continue; }
    baru.push(kabelBaru(a.id, b.id, isi));
  }
  return { dok: baru.length ? { ...d, kabel: [...d.kabel, ...baru] } : d, kabel: baru.map(c => c.id), dilewati };
}

export function tambahTerhubung(d: DokSLD, id: string, arah: Arah, isi: Partial<Kabel> = {}, celah = JARAK_CEPAT): { dok: DokSLD; id: string; kabel: string } | null {
  const p = d.perangkat.find(x => x.id === id);
  if (!p || d.perangkat.length >= MAKS_PERANGKAT || d.kabel.length >= MAKS_KABEL) return null;
  const A = areaPerangkat(p, d), batas = areaDok(d);
  const dx = arah === 'kanan' ? A.w + celah : arah === 'kiri' ? -(A.w + celah) : 0;
  const dy = arah === 'bawah' ? A.h + celah : arah === 'atas' ? -(A.h + celah) : 0;
  const jepit = (v: number, lo: number, hi: number) => Math.round(Math.min(Math.max(lo, hi), Math.max(lo, v)) * 2) / 2;
  const q: Perangkat = {
    ...p, id: idBaru('p'),
    x: jepit(p.x + dx, batas.x, batas.x + batas.w - p.w), y: jepit(p.y + dy, batas.y, batas.y + batas.h - p.h),
  };
  const c = kabelBaru(p.id, q.id, isi);
  return { dok: { ...d, perangkat: [...d.perangkat, q], kabel: [...d.kabel, c] }, id: q.id, kabel: c.id };
}

export function posisiObjek(d: DokSLD, id: string): Titik | null {
  const o = d.perangkat.find(p => p.id === id) ?? d.teks.find(t => t.id === id) ?? (d.zona ?? []).find(z => z.id === id) ?? (d.garisBebas ?? []).find(g => g.id === id);
  return o ? { x: o.x, y: o.y } : null;
}

export function geserUlang(d: DokSLD, terakhir: { asal: string[]; salinan: string[] } | null, terpilih: string[], bawaan: Titik = { x: 8, y: 8 }): Titik {
  if (!terakhir || terakhir.salinan.length !== terpilih.length || !terakhir.salinan.every(id => terpilih.includes(id))) return bawaan;
  const a = posisiObjek(d, terakhir.asal[0]), s = posisiObjek(d, terakhir.salinan[0]);
  if (!a || !s) return bawaan;
  const g = { x: Math.round((s.x - a.x) * 100) / 100, y: Math.round((s.y - a.y) * 100) / 100 };
  return Math.abs(g.x) + Math.abs(g.y) < 0.01 ? bawaan : g;
}
