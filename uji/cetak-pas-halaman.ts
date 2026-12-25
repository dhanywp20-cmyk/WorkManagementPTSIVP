import { HITUNG_HALAMAN, htmlLembar, SKALA_GAMBAR } from '../lib/dokumen/lembar-cetak';
import { tengahLangkah } from '../app/(portal)/tools-team/_components/led/koneksi/svg-modul';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); }
}
const hitung = new Function(`return ${HITUNG_HALAMAN}`)() as (blok: { h: number; mb: number }[], P: number) => number;
const b = (h: number, mb = 0) => ({ h, mb });

console.log('\n1. Simulasi jumlah halaman cetak');
cek('isi pendek = 1 halaman', hitung([b(200), b(300), b(100)], 1000) === 1);
cek('blok yang tidak muat pindah utuh ke halaman berikut', hitung([b(700), b(400)], 1000) === 2);
cek('blok lebih tinggi dari halaman memakan halaman tambahan', hitung([b(2500)], 1000) === 3);
cek('margin bawah ikut dihitung', hitung([b(500, 100), b(450)], 1000) === 2);
cek('toleransi 0,5 px tidak menambah halaman', hitung([b(500), b(500.4)], 1000) === 1);
cek('skala gambar menurun dan di bawah 1', SKALA_GAMBAR.every((s, i) => s < 1 && (i === 0 || s < SKALA_GAMBAR[i - 1])));

console.log('\n2. Tanda tangan menyatu dengan catatan & footer');
const html = htmlLembar({
  judul: 'Uji', subjudul: 'Sub', kepala: [['Tanggal', '1 Januari 2026']], seksi: [{ judul: 'Isi', jenis: 'html', html: '<p>x</p>' }],
  catatan: 'Catatan uji', tandaTangan: [{ label: 'Dibuat oleh', nama: 'A' }, { label: 'Diperiksa', nama: 'B' }],
});
const akhir = html.indexOf('<div class="akhir">'), ttd = html.indexOf('class="ttd"'), footer = html.indexOf('class="footer"');
cek('blok akhir membungkus tanda tangan & footer', akhir > 0 && ttd > akhir && footer > ttd);
cek('blok akhir tidak boleh terpotong halaman', /\.akhir\s*\{[^}]*break-inside:\s*avoid/.test(html));
cek('skrip penyesuai halaman disisipkan', html.includes('<script>(function () {') && html.includes('pas-cetak'));

console.log('\n3. Anak panah di tengah setiap langkah receiving card');
const lurus = tengahLangkah([0, 0], [10, 0]);
cek('langkah lurus: panah di titik tengah, arah ke kanan', !!lurus && Math.abs(lurus.x - 5) < 1e-9 && lurus.y === 0 && lurus.ux === 1 && lurus.l === 10);
const siku = tengahLangkah([0, 0], [10, 10]);
cek('langkah bersiku: panah di tengah panjang lintasan', !!siku && Math.abs(Math.abs(siku.x - 0) + Math.abs(siku.y - 0) - 10) < 1e-6);
cek('titik sama = tidak ada panah', tengahLangkah([3, 3], [3, 3]) === null);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
