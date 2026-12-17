export interface OpsiKolom {
  catatan?: string;
  min?: number;
  maks?: number;
  langkah?: number;
  satuan?: string;
  pilihan?: readonly (readonly [string, string])[];
  baris?: number;
}

export type JenisKolom = 'teks' | 'area' | 'warna' | 'geser' | 'pilihan' | 'gambar';

export interface KolomLogin<K extends string = string> extends OpsiKolom {
  kunci: K;
  jenis: JenisKolom;
  label: string;
  bawaan: string;
}

export interface KelompokLogin<K extends string = string> {
  id: string;
  judul: string;
  catatan: string;
  kolom: readonly KolomLogin<K>[];
}

export function kolom<const K extends string>(
  jenis: JenisKolom, kunci: K, label: string, bawaan: string, opsi: OpsiKolom = {},
): KolomLogin<K> {
  return { jenis, kunci, label, bawaan, ...opsi };
}
