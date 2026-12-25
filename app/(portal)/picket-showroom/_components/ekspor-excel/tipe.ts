import type { PustakaXlsx } from '@/lib/dokumen/xlsx-loader';
import type { KegiatanEntry, PiketRow } from '../shared';

export interface DataEksporPiket {
  piket: PiketRow[];
  kegiatan: KegiatanEntry[];
  tanggalEkspor: string;
  periode?: string;
}

export type BukuKerja = ReturnType<PustakaXlsx['utils']['book_new']>;
export type PenulisLembar = (XLSX: PustakaXlsx, wb: BukuKerja, data: DataEksporPiket) => void;
