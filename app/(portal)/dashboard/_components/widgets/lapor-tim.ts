'use client';

import { useMemo } from 'react';
import { hitungKinerja, laporPerHari, seringKosong, type LaporHarian } from '@/lib/kpi/kinerja-tim';
import { useMingguTim } from './minggu-tim';
import type { Anggota, DaftarTim } from './daftar-tim';

const BANYAK_SERING_KOSONG = 6;

export interface LaporPekan { hari: LaporHarian[]; kosong: ReturnType<typeof seringKosong> }

export function useLaporMinggu(rows: Anggota[], tanggal: string): { minggu: LaporPekan | null; memuat: boolean } {
  const data = useMingguTim(0);
  const minggu = useMemo(() => {
    if (data.loading || data.gagal || !rows.length) return null;
    const { baris } = hitungKinerja({ anggota: rows, minggu: data, mingguIni: true, deret: undefined, mulai: data.mulai, akhir: data.akhir, hariIni: tanggal });
    return { hari: laporPerHari(baris, data, tanggal), kosong: seringKosong(baris, BANYAK_SERING_KOSONG) };
  }, [rows, tanggal, data]);
  return { minggu, memuat: data.loading };
}

export function jumlahStatus({ rows, hariKerja }: Pick<DaftarTim, 'rows' | 'hariKerja'>, minggu: LaporHarian[] | undefined) {
  if (hariKerja || !minggu) {
    const hitung = (s: Anggota['status']) => rows.filter(r => r.status === s).length;
    return { manual: hitung('manual'), otomatis: hitung('otomatis'), kosong: hitung('kosong') };
  }
  const jumlah = (k: 'manual' | 'otomatis' | 'kosong') => minggu.reduce((n, h) => n + h[k], 0);
  return { manual: jumlah('manual'), otomatis: jumlah('otomatis'), kosong: jumlah('kosong') };
}
