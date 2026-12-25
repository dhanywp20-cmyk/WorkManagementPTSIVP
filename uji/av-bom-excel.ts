import { dataEksporBom } from '../lib/av/bom-excel';
import { susunAoa } from '../lib/dokumen/ekspor-tabel';
import type { BarisBOM } from '../lib/av/hitung/bom';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

console.log('\nBOM ke Excel (LED Configurator & Videowall / IFP)');
const baris: BarisBOM[] = [
  { kunci: 'panel', item: 'Panel videowall 55"', qty: 4, satuan: 'unit', ket: 'bezel 0,88 mm' },
  { kunci: 'bracket', item: 'Bracket', qty: 0, satuan: 'set', ket: '' },
  { kunci: 'hdmi', item: 'Kabel HDMI', qty: 5, satuan: 'pcs', ket: '' },
];
const nilai = { subtotal: 4 * 10_000_000 + 5 * 150_000, ppn: 0, total: 0 };
nilai.ppn = nilai.subtotal * 0.11; nilai.total = nilai.subtotal + nilai.ppn;
const tanpaHarga = dataEksporBom('BOM Videowall - RS A', baris, {}, 11, { subtotal: 0, ppn: 0, total: 0 }, [['Project', 'RS A'], ['Customer', '']]);
cek('baris qty 0 tidak ikut, nomor urut ulang', tanpaHarga.baris.length === 2 && tanpaHarga.baris[1].no === 2 && tanpaHarga.baris[1].item === 'Kabel HDMI');
cek('tanpa harga: tanpa baris subtotal / total', !tanpaHarga.baris.some(b => b.item === 'TOTAL'));
cek('qty tetap angka (bisa dijumlah di Excel)', typeof tanpaHarga.baris[0].qty === 'number');
const harga = { panel: 10_000_000, hdmi: 150_000 };
const e = dataEksporBom('Penawaran Videowall', baris, harga, 11, nilai);
cek('jumlah = harga × qty sebagai angka', e.baris[0].jumlah === 40_000_000 && e.baris[1].jumlah === 750_000);
cek('subtotal, PPN 11% & total di bawah', e.baris.slice(-3).map(b => b.item).join('|') === 'Subtotal|PPN 11%|TOTAL' && e.baris.at(-1)!.jumlah === nilai.total);
const { aoa, kepala } = susunAoa(tanpaHarga, '11 Desember 2026');
cek('judul, keterangan & filter project terisi, customer kosong dilewati', aoa[0][0] === 'BOM Videowall - RS A' && String(aoa[2][0]).includes('Project = RS A') && !String(aoa[2][0]).includes('Customer'));
cek('kepala kolom lengkap', aoa[kepala].join('|') === 'No|Item|Qty|Satuan|Harga satuan (Rp)|Jumlah (Rp)|Keterangan');
cek('nilai angka tidak berubah jadi teks', aoa[kepala + 1][2] === 4 && aoa[kepala + 1][0] === 1);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
