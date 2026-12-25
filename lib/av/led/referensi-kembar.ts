import type { RefLED } from '@/lib/tools/desain-ruang';
import { brandModul } from '../hitung/inti';
import { berkunci, type Butir, butirDari, type JenisRef, kunciSetara, namaTampil, petakan, susun } from './referensi-butir';

type Ciri = { l: string; v: string; tanda: string };

function ciri(b: Butir): Ciri[] {
  if (b.jenis === 'brand') return [];
  if (b.jenis === 'modul') {
    const m = b.isi, unit = m.unit === 'cabinet' ? 'Cabinet' : 'Modul';
    return [
      { l: 'ukuran', v: `${m.w}×${m.h} mm`, tanda: `${m.w}×${m.h}` }, { l: 'pixel', v: `${m.pxW}×${m.pxH} px`, tanda: `${m.pxW}×${m.pxH}px` },
      { l: 'tipe', v: m.tipe, tanda: m.tipe }, { l: 'unit', v: unit, tanda: unit }, { l: 'pitch', v: `${m.pitch} mm`, tanda: `${m.pitch}mm` },
    ];
  }
  const h = b.isi, sender = h.senderBawaan ? 'dengan sender' : 'tanpa sender';
  return [
    { l: 'port LAN', v: String(h.port), tanda: `${h.port} LAN` }, { l: 'maks pixel', v: h.maksPx.toLocaleString('id-ID'), tanda: `${Math.round(h.maksPx / 1e5) / 10} jt px` },
    { l: 'sender bawaan', v: sender, tanda: sender },
  ];
}

const bedaCiri = (a: Butir, b: Butir) => { const A = ciri(a); return ciri(b).filter((c, i) => c.v !== A[i]?.v); };

export const spekSama = (a: Butir, b: Butir) => a.jenis === b.jenis && !bedaCiri(a, b).length;

const MAKS_NAMA = { modul: 80, kartu: 60, vp: 60 };

function beriTanda(b: Butir, tanda: string): Butir {
  if (b.jenis === 'brand') return b;
  const tempel = (awal: string) => `${awal.slice(0, MAKS_NAMA[b.jenis] - tanda.length - 1).trim()} ${tanda}`.trim();
  return b.jenis === 'modul' ? { jenis: 'modul', isi: { ...b.isi, model: tempel(b.isi.model?.trim() ?? '') } } : { jenis: b.jenis, isi: { ...b.isi, nama: tempel(b.isi.nama.trim()) } };
}

export function bedakanNama(b: Butir, pembanding: Butir, ada: Map<string, Butir>): Butir | null {
  const tanda = bedaCiri(pembanding, b).map(c => c.tanda);
  for (let n = 2; ; n++) {
    const calon = beriTanda(b, tanda.shift() ?? String(n)), punya = ada.get(kunciSetara(calon));
    if (!punya) return calon;
    if (spekSama(punya, b)) return null;
  }
}

export interface Kembar { kunci: string; jenis: JenisRef; nama: string; baris: number[]; sama: boolean; beda: string }

export function cariKembar(r: RefLED): Kembar[] {
  const grup = new Map<string, { b: Butir; i: number }[]>(), ke: Record<JenisRef, number> = { brand: 0, modul: 0, kartu: 0, vp: 0 };
  for (const b of butirDari(r)) {
    const k = kunciSetara(b);
    grup.set(k, [...(grup.get(k) ?? []), { b, i: ke[b.jenis]++ }]);
  }
  return [...grup].filter(([, g]) => g.length > 1).map(([kunci, g]) => {
    const awal = g[0].b, label = new Set(g.slice(1).flatMap(x => bedaCiri(awal, x.b).map(c => c.l)));
    const beda = ciri(awal).filter(c => label.has(c.l)).map(c => `${c.l} ${g.map(x => ciri(x.b).find(y => y.l === c.l)!.v).join(' / ')}`).join(', ');
    return { kunci, jenis: awal.jenis, nama: namaTampil(awal), baris: g.map(x => x.i), sama: !label.size, beda };
  });
}

function satukanBrand(r: RefLED, tim: RefLED): RefLED {
  const diTim = new Set((tim.brand ?? []).map(b => b.nama.trim())), utama = new Map<string, string>();
  for (const b of r.brand ?? []) {
    const n = b.nama.trim(), k = n.toLowerCase();
    if (!utama.has(k) || (diTim.has(n) && !diTim.has(utama.get(k)!))) utama.set(k, n);
  }
  const ganti = (n: string) => utama.get(n.toLowerCase()) ?? n;
  return {
    ...r, ...(r.brand ? { brand: r.brand.filter((b, i, a) => ganti(b.nama.trim()) === b.nama.trim() && a.findIndex(x => x.nama.trim() === b.nama.trim()) === i) } : {}),
    modul: r.modul.map(m => (m.brand && ganti(brandModul(m)) !== brandModul(m) ? { ...m, brand: ganti(brandModul(m)) } : m)),
  };
}

export function bereskanKembar(r: RefLED, tim: RefLED, hanya?: string): { hasil: RefLED; digabung: number; dibedakan: number } {
  const awal = !hanya || hanya.startsWith('brand:') ? satukanBrand(r, tim) : r;
  const diTim = petakan(tim), daftar = berkunci(awal);
  const ada = new Map(daftar.map(([, b]) => [kunciSetara(b), b])), utama = new Map<string, Butir[]>();
  for (const tahap of [true, false]) for (const [k, b] of daftar) {
    const s = kunciSetara(b);
    if (diTim.has(k) === tahap && !utama.has(s)) utama.set(s, [b]);
  }
  let digabung = 0, dibedakan = 0;
  const hasil: Butir[] = [];
  for (const [, b] of daftar) {
    const s = kunciSetara(b), simpan = utama.get(s)!;
    if (simpan[0] === b || b.jenis === 'brand' || (hanya && hanya !== s)) { hasil.push(b); continue; }
    if (simpan.some(x => spekSama(x, b))) { digabung++; continue; }
    const baru = bedakanNama(b, simpan[0], ada);
    simpan.push(b);
    if (!baru) { digabung++; continue; }
    ada.set(kunciSetara(baru), baru); hasil.push(baru); dibedakan++;
  }
  const selamatkan = (b: Butir): Butir => {
    if (b.jenis === 'brand' || b.jenis === 'modul' || b.isi.panel) return b;
    const kembaran = daftar.map(([, x]) => x).find(x => x.jenis === b.jenis && kunciSetara(x) === kunciSetara(b) && spekSama(x, b) && 'panel' in x.isi && !!x.isi.panel);
    return kembaran && (kembaran.jenis === 'kartu' || kembaran.jenis === 'vp') ? { ...b, isi: { ...b.isi, panel: kembaran.isi.panel } } : b;
  };
  return { hasil: susun(digabung ? hasil.map(selamatkan) : hasil), digabung: digabung + (r.brand?.length ?? 0) - (awal.brand?.length ?? 0), dibedakan };
}
