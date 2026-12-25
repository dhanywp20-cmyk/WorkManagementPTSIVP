import type { SudutMulai } from '@/lib/av/hitung/inti';

export interface UrutanModul { kol: number; no: number[] }
export interface PolaUrutan { mulai: SudutMulai; arah: 'horizontal' | 'vertikal'; bolak: boolean }

export const MAKS_MODUL_URUT = 256;

const permutasi = (no: number[]) => new Set(no).size === no.length && no.every(v => Number.isInteger(v) && v >= 1 && v <= no.length);

export const urutanBawaan = (jumlah: number): number[] => Array.from({ length: jumlah }, (_, i) => i + 1);

export function bersihkanUrutan(x: unknown): UrutanModul | null {
  const o = x as Partial<UrutanModul> | null;
  if (!o || typeof o !== 'object' || !Array.isArray(o.no) || o.no.length < 2 || o.no.length > MAKS_MODUL_URUT || !permutasi(o.no)) return null;
  if (!Number.isInteger(o.kol) || o.kol! < 1 || o.no.length % o.kol!) return null;
  return { kol: o.kol!, no: [...o.no] };
}

export function urutanPakai(u: UrutanModul | null | undefined, kol: number, baris: number): { no: number[]; custom: boolean } {
  const awal = urutanBawaan(kol * baris);
  if (!u || u.kol !== kol || u.no.length !== awal.length) return { no: awal, custom: false };
  return { no: u.no, custom: u.no.some((v, i) => v !== awal[i]) };
}

export function urutanPola(kol: number, baris: number, { mulai, arah, bolak }: PolaUrutan): number[] {
  const no: number[] = new Array(kol * baris).fill(0);
  const [utama, jalur] = arah === 'horizontal' ? [kol, baris] : [baris, kol];
  const kanan = mulai.startsWith('kanan'), bawah = mulai.endsWith('bawah');
  let n = 1;
  for (let j = 0; j < jalur; j++) for (let i = 0; i < utama; i++) {
    const u = bolak && j % 2 ? utama - 1 - i : i;
    const [c, r] = arah === 'horizontal' ? [u, j] : [j, u];
    no[(bawah ? baris - 1 - r : r) * kol + (kanan ? kol - 1 - c : c)] = n++;
  }
  return no;
}

const SUDUT_POLA: SudutMulai[] = ['kiri-atas', 'kanan-atas', 'kiri-bawah', 'kanan-bawah'];

export function polaDari(no: number[], kol: number, baris: number): PolaUrutan | null {
  for (const bolak of [false, true]) for (const arah of ['horizontal', 'vertikal'] as const) for (const mulai of SUDUT_POLA) {
    if (urutanPola(kol, baris, { mulai, arah, bolak }).every((v, i) => v === no[i])) return { mulai, arah, bolak };
  }
  return null;
}

export const tukarModul = (no: number[], a: number, b: number): number[] => no.map((v, i) => (i === a ? no[b] : i === b ? no[a] : v));

export function nomoriModul(pilihan: number[], jumlah: number): number[] | null {
  const urut = pilihan.length === jumlah - 1 ? [...pilihan, urutanBawaan(jumlah).map(v => v - 1).find(i => !pilihan.includes(i))!] : pilihan;
  if (urut.length !== jumlah) return null;
  const no: number[] = new Array(jumlah).fill(0);
  urut.forEach((posisi, i) => { no[posisi] = i + 1; });
  return no;
}

export const teksUrutan = (no: number[], kol: number): string =>
  Array.from({ length: no.length / kol }, (_, r) => no.slice(r * kol, (r + 1) * kol).map(v => `M${v}`).join(' ')).join(' / ');
