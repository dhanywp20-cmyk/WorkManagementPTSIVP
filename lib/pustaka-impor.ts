import { type Bidang, type EntriPustaka, type JenisPustaka, periksaEntri } from './pustaka';

export const MAKS_IMPOR = 500;

export const judulKolom = (b: Bidang) => `${b.l}${b.satuan ? ` (${b.satuan})` : ''}${b.wajib ? ' *' : ''}`;
export const kepalaTemplate = (j: JenisPustaka) => ['Nama *', ...j.bidang.map(judulKolom)];

export function petunjukTemplate(j: JenisPustaka): string[][] {
  const ket = (b: Bidang) => b.tipe === 'angka' ? `Angka${b.min !== undefined ? ` ${b.min}` : ''}${b.maks !== undefined ? ` s/d ${b.maks}` : ''}${b.satuan ? ` ${b.satuan}` : ''}`
    : b.tipe === 'pilih' ? 'Pilih salah satu' : b.tipe === 'panjang' ? 'Teks panjang' : 'Teks';
  return [
    ['Kolom', 'Wajib', 'Isi', 'Nilai yang sah'],
    ['Nama', 'Ya', 'Teks (unik per jenis)', 'Nama sama dengan entri Anda yang sudah ada = entri itu diperbarui (sel kosong tidak menghapus nilai lama)'],
    ...j.bidang.map(b => [b.l, b.wajib ? 'Ya' : '', ket(b), b.opsi ? b.opsi.map(o => `${o.v} = ${o.l}`).join('; ') : '']),
  ];
}

const normal = (s: unknown) => String(s ?? '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[*:]/g, '').replace(/\s+/g, ' ').trim();

export function petaKolom(kepala: unknown[], j: JenisPustaka): { nama: number; kolom: Map<number, Bidang>; diabaikan: string[] } {
  const kolom = new Map<number, Bidang>(), diabaikan: string[] = [];
  let nama = -1;
  kepala.forEach((h, i) => {
    const n = normal(h);
    if (!n) return;
    if (n === 'nama' && nama < 0) { nama = i; return; }
    const b = j.bidang.find(x => normal(x.l) === n || x.k.toLowerCase() === n);
    if (b && ![...kolom.values()].includes(b)) kolom.set(i, b); else diabaikan.push(String(h).trim());
  });
  return { nama, kolom, diabaikan };
}

export function nilaiSel(b: Bidang, v: unknown): string | number {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  if (!s) return '';
  if (b.tipe === 'pilih') {
    const t = s.toLowerCase();
    return b.opsi?.find(o => o.v.toLowerCase() === t || o.l.toLowerCase() === t)?.v ?? s;
  }
  if (b.tipe === 'angka') {
    const t = s.replace(/\s+/g, '').replace(new RegExp(`${(b.satuan ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '')}$`, 'i'), '');
    if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ''));
    const x = Number(t.replace(',', '.'));
    return Number.isFinite(x) ? x : s;
  }
  return s;
}

export type StatusImpor = 'baru' | 'perbarui' | 'galat';
export interface BarisImpor { baris: number; nama: string; status: StatusImpor; alasan?: string; id?: string; data: Record<string, string | number> }

export function bacaImpor(aoa: unknown[][], j: JenisPustaka, ada: EntriPustaka[]):
  { ok: true; baris: BarisImpor[]; diabaikan: string[] } | { ok: false; alasan: string } {
  const iKepala = aoa.findIndex(r => Array.isArray(r) && r.some(h => normal(h) === 'nama'));
  if (iKepala < 0) return { ok: false, alasan: 'Kolom "Nama" tidak ditemukan - pakai template dari tombol Unduh template.' };
  const { nama, kolom, diabaikan } = petaKolom(aoa[iKepala], j);
  if (!kolom.size) return { ok: false, alasan: `Tidak ada kolom yang cocok dengan ${j.l} - pakai template dari tombol Unduh template.` };
  const isi = aoa.slice(iKepala + 1).map((r, i) => ({ r: Array.isArray(r) ? r : [], no: iKepala + i + 2 })).filter(({ r }) => r.some(v => String(v ?? '').trim()));
  if (!isi.length) return { ok: false, alasan: 'Belum ada baris data di bawah judul kolom.' };
  if (isi.length > MAKS_IMPOR) return { ok: false, alasan: `Maksimal ${MAKS_IMPOR} baris sekali impor - pecah file menjadi beberapa bagian.` };
  const lama = new Map(ada.map(e => [e.nama.trim().toLowerCase(), e]));
  const dilihat = new Map<string, number>();
  const baris = isi.map(({ r, no }): BarisImpor => {
    const data: Record<string, string | number> = {};
    kolom.forEach((b, i) => { const v = nilaiSel(b, r[i]); if (v !== '') data[b.k] = v; });
    const n = String(r[nama] ?? '').trim();
    const cek = periksaEntri(j.v, n, data);
    if (!cek.ok) return { baris: no, nama: n, status: 'galat', alasan: cek.alasan, data };
    const kunci = cek.nama.toLowerCase();
    if (dilihat.has(kunci)) return { baris: no, nama: cek.nama, status: 'galat', alasan: `Nama ganda dengan baris ${dilihat.get(kunci)}.`, data: cek.data };
    dilihat.set(kunci, no);
    const e = lama.get(kunci);
    if (!e) return { baris: no, nama: cek.nama, status: 'baru', data: cek.data };
    if (!e.bolehUbah) return { baris: no, nama: cek.nama, status: 'galat', alasan: 'Nama sudah dipakai entri milik orang lain.', data: cek.data };
    const gabung = periksaEntri(j.v, cek.nama, { ...e.data, ...cek.data });
    if (!gabung.ok) return { baris: no, nama: cek.nama, status: 'galat', alasan: gabung.alasan, data: cek.data };
    return { baris: no, nama: cek.nama, status: 'perbarui', id: e.id, data: gabung.data };
  });
  return { ok: true, baris, diabaikan };
}
