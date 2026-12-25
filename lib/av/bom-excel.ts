import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';
import type { BarisBOM } from './hitung/bom';

export interface BarisBomExcel { no: number | ''; item: string; qty: number | ''; satuan: string; harga: number | ''; jumlah: number | ''; ket: string }

export function dataEksporBom(judul: string, baris: BarisBOM[], harga: Record<string, number>, ppn: number,
  nilai: { subtotal: number; ppn: number; total: number }, filter: [string, string][] = []): Ekspor<BarisBomExcel> {
  const isi = baris.filter(b => b.qty > 0);
  const adaHarga = isi.some(b => (harga[b.kunci] ?? 0) > 0);
  const kosong = { no: '' as const, qty: '' as const, satuan: '', harga: '' as const, ket: '' };
  return {
    judul, menu: 'AV Solution Tools', filter,
    kolom: [
      { judul: 'No', ambil: r => r.no, angka: true },
      { judul: 'Item', ambil: r => r.item },
      { judul: 'Qty', ambil: r => r.qty, angka: true },
      { judul: 'Satuan', ambil: r => r.satuan },
      { judul: 'Harga satuan (Rp)', ambil: r => r.harga, angka: true },
      { judul: 'Jumlah (Rp)', ambil: r => r.jumlah, angka: true },
      { judul: 'Keterangan', ambil: r => r.ket },
    ],
    baris: [
      ...isi.map((b, i) => {
        const h = harga[b.kunci] ?? 0;
        return { no: i + 1, item: b.item, qty: b.qty, satuan: b.satuan, harga: h > 0 ? h : '' as const, jumlah: h > 0 ? h * b.qty : '' as const, ket: b.ket };
      }),
      ...(adaHarga ? [
        { ...kosong, item: 'Subtotal', jumlah: nilai.subtotal },
        { ...kosong, item: `PPN ${ppn}%`, jumlah: nilai.ppn },
        { ...kosong, item: 'TOTAL', jumlah: nilai.total },
      ] : []),
    ],
  };
}
