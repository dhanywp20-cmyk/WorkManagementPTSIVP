import { readFileSync } from 'node:fs';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); }
}
const D = 'app/(portal)/tools-team/_components/desain3d';
const bilah = readFileSync(`${D}/panel/alat/BilahAlat.tsx`, 'utf8'), aksi = readFileSync(`${D}/aksi/useAksiDesain.ts`, 'utf8');

const menu = bilah.slice(bilah.indexOf('<Menu label="Menu file"'), bilah.indexOf('</Menu>'));
cek('menu File punya item Baru (ruang kosong)', /label="Baru \(ruang kosong\)"[^\n]*onClick=\{a\.aksi\.desainBaru\}/.test(menu));
cek('item Baru disembunyikan untuk akun hanya lihat', /\{!hanyaLihat && <ItemMenu ikon=\{FilePlus2\} label="Baru/.test(menu));
cek('Baru dari template ada di grup atas, sebelum Buka', menu.indexOf('Baru dari template') > 0 && menu.indexOf('Baru dari template') < menu.indexOf('Buka desain'));
cek('urutan File: Baru → Buka → Simpan', menu.indexOf('Baru (ruang kosong)') < menu.indexOf('Buka desain') && menu.indexOf('Buka desain') < menu.indexOf('label="Simpan"'));
cek('Baru dari template tidak menutup panel kategori yang sudah terbuka', /if \(sisi !== 'kategori'\) bukaSisi\('kategori'\)/.test(menu));

const fn = aksi.slice(aksi.indexOf('const desainBaru = '), aksi.indexOf('const tambahSetKelas'));
cek('konfirmasi hanya bila ada perubahan belum disimpan', /if \(!K\.adaPerubahan\) \{ desainBaruYa\(\); return; \}/.test(fn) && /danger: true/.test(fn));
cek('ruang kosong: benda [] dan ruang awal', /r: Ruang = \{ \.\.\.RUANG_AWAL \}, kosong: Benda\[\] = \[\]/.test(fn) && /setBenda\(kosong\)/.test(fn));
cek('dasar diset supaya desain baru tidak dianggap berubah', /setDasar\(ambilKunci\(r, kosong, nama\)\)/.test(fn));
cek('riwayat undo dimulai ulang dengan nilai yang sama', /riwayat\.mulaiBaru\(\{ ruang: r, benda: kosong \}\)/.test(fn));
cek('lepas dari desain server (Simpan membuat berkas baru)', /setDesainAktif\(null\)/.test(fn) && /setAsal\(\{ jenis: 'baru' \}\)/.test(fn));
cek('parameter ?desain= dibuang dari URL', /searchParams\.delete\('desain'\)/.test(fn) && /history\.replaceState/.test(fn));
cek('desainBaru diekspor dari useAksiDesain', /return \{\s*desainBaru,/.test(aksi));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
