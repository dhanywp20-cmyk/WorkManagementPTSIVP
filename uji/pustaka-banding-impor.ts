import { type EntriPustaka, jenisPustaka } from '../lib/pustaka/inti';
import { barisBanding, MAKS_BANDING, tsvBanding, tukarPilihan } from '../lib/pustaka/banding';
import { bacaImpor, kepalaTemplate, MAKS_IMPOR, nilaiSel, petaKolom, petunjukTemplate } from '../lib/pustaka/impor';
import { kategoriPustaka, ringkasPustaka, saringPustaka } from '../lib/perbandingan/pustaka';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); }
}
const proyektor = jenisPustaka('proyektor')!;
const e = (id: string, nama: string, data: Record<string, string | number>, bolehUbah = true): EntriPustaka => ({ id, jenis: 'proyektor', nama, data, bolehUbah });
const A = e('a', 'Epson L630U', { merek: 'Epson', lumen: 6200, resolusi: 'WUXGA', throwMin: 1.35, throwMaks: 2.2, sumber: 'laser' });
const B = e('b', 'Panasonic VMZ61', { merek: 'Panasonic', lumen: 6200, resolusi: 'WUXGA', throwMin: 1.09, throwMaks: 1.77 }, false);

console.log('\n1. Bandingkan entri Pustaka');
const baris = barisBanding(proyektor, [A, B]);
const r = (k: string) => baris.find(x => x.k === k);
cek('nilai sama = tidak ditandai beda', r('lumen')?.beda === false && r('resolusi')?.beda === false);
cek('nilai berbeda = ditandai', r('merek')?.beda === true && r('throwMin')?.beda === true);
cek('label pilihan & satuan ditampilkan', r('resolusi')?.nilai[0] === 'WUXGA 1920×1200' && r('lumen')?.nilai[0].endsWith(' lm') === true);
cek('bidang kosong di semua entri disembunyikan', !r('watt') && !r('kontras'));
cek('bidang terisi sebagian tetap tampil (— untuk kosong)', r('sumber')?.nilai[1] === '—' && r('sumber')?.beda === true);
const tsv = tsvBanding(proyektor, [A, B], baris).split('\n');
cek('TSV: baris judul berisi nama produk', tsv[0] === 'Proyektor\tEpson L630U\tPanasonic VMZ61' && tsv.length === baris.length + 1);
let pilih: string[] = [];
for (const id of ['1', '2', '3', '4', '5']) pilih = tukarPilihan(pilih, id);
cek(`pilihan dibatasi ${MAKS_BANDING} & bisa dilepas`, pilih.length === MAKS_BANDING && tukarPilihan(pilih, '2').join() === '1,3,4');

console.log('\n2. Impor Excel');
cek('template berisi Nama + semua bidang dengan satuan', kepalaTemplate(proyektor)[0] === 'Nama *' && kepalaTemplate(proyektor).includes('Lumen (lm) *'));
cek('petunjuk mencantumkan nilai pilihan yang sah', petunjukTemplate(proyektor).some(r => r[0] === 'Resolusi' && r[3].includes('WUXGA = WUXGA 1920×1200')));
const peta = petaKolom(['Nama *', 'Lumen (lm) *', 'merek', 'Kolom asing', 'Resolusi'], proyektor);
cek('judul kolom dikenali dari label, kunci, atau dengan satuan/bintang', peta.nama === 0 && peta.kolom.get(1)?.k === 'lumen' && peta.kolom.get(2)?.k === 'merek' && peta.kolom.get(4)?.k === 'resolusi');
cek('kolom tak dikenal dilaporkan', peta.diabaikan.join() === 'Kolom asing');
const lumen = proyektor.bidang.find(b => b.k === 'lumen')!, tr = proyektor.bidang.find(b => b.k === 'throwMin')!, res = proyektor.bidang.find(b => b.k === 'resolusi')!;
cek('angka: pemisah ribuan & satuan dibuang, koma desimal diterima', nilaiSel(lumen, '6.200') === 6200 && nilaiSel(lumen, '6,200 lm') === 6200 && nilaiSel(tr, '1,35') === 1.35 && nilaiSel(lumen, 7000) === 7000);
cek('pilihan: kode atau label diterima', nilaiSel(res, 'wuxga') === 'WUXGA' && nilaiSel(res, 'Full HD 1920×1080') === 'FHD');
const aoa = [
  ['Template Proyektor'], [],
  ['Nama *', 'Merek', 'Lumen (lm) *', 'Resolusi', 'Throw ratio min (wide) *', 'Throw ratio maks (tele) *'],
  ['Sony PHZ61', 'Sony', 6400, 'WUXGA', 1.39, 2.22],
  ['Epson L630U', 'Epson', '6.500', 'wuxga', '1,35', '2,2'],
  ['Panasonic VMZ61', 'Panasonic', 6200, 'WUXGA', 1.09, 1.77],
  ['Sony PHZ61', 'Sony', 6400, 'WUXGA', 1.39, 2.22],
  ['Tanpa lumen', 'X', '', 'FHD', 1, 2],
  ['', '', '', '', '', ''],
];
const h = bacaImpor(aoa, proyektor, [A, B]);
const s = (n: number) => (h.ok ? h.baris.find(x => x.baris === n) : undefined);
cek('baris baru dikenali', h.ok && s(4)?.status === 'baru' && s(4)?.data.lumen === 6400);
cek('nama sama dengan entri milik sendiri = perbarui', s(5)?.status === 'perbarui' && s(5)?.id === 'a' && s(5)?.data.lumen === 6500);
cek('perbarui hanya menimpa kolom yang ada di file (data lama tetap)', s(5)?.data.sumber === 'laser');
cek('nama milik orang lain = galat', s(6)?.status === 'galat' && /orang lain/.test(s(6)?.alasan ?? ''));
cek('nama ganda di file = galat dengan nomor baris', s(7)?.status === 'galat' && /baris 4/.test(s(7)?.alasan ?? ''));
cek('bidang wajib kosong = galat', s(8)?.status === 'galat' && /Lumen/.test(s(8)?.alasan ?? ''));
cek('baris kosong diabaikan', h.ok && h.baris.length === 5);
cek('tanpa kolom Nama ditolak', !bacaImpor([['Lumen'], [5000]], proyektor, []).ok);
cek(`lebih dari ${MAKS_IMPOR} baris ditolak`, !bacaImpor([['Nama', 'Lumen'], ...Array.from({ length: MAKS_IMPOR + 1 }, (_, i) => [`P${i}`, 5000])], proyektor, []).ok);

console.log('\n3. Library Comparison');
const pustaka = [
  ringkasPustaka({ id: '1', judul: 'LG 22SM3G vs DigiSIGN', kategori: 'Display 22"', bahasa: 'en', produk: [{ merek: 'LG', nama: '22SM3G-B' }] }),
  ringkasPustaka({ id: '2', judul: 'Proyektor laser', kategori: 'Proyektor', bahasa: 'id', produk: [{ merek: 'Epson', nama: 'EB-L630U' }] }),
  ringkasPustaka({ id: '3', judul: 'Café signage', kategori: 'Display 22"', bahasa: 'id', produk: 'bukan array' }),
];
cek('ringkasan aman untuk data rusak', pustaka[2].produk.length === 0 && pustaka[1].bahasa === 'id');
cek('cari di merek / model, tanpa peduli aksen', saringPustaka(pustaka, { cari: 'epson l630' }).length === 1 && saringPustaka(pustaka, { cari: 'cafe' }).length === 1);
cek('saring kategori & bahasa', saringPustaka(pustaka, { kategori: 'Display 22"', bahasa: 'id' }).map(x => x.id).join() === '3');
cek('kategori diurutkan dari yang terbanyak', kategoriPustaka(pustaka)[0].v === 'Display 22"' && kategoriPustaka(pustaka)[0].n === 2);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
