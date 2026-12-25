import { tanggalLokal } from '../lib/umum/tanggal-lokal';
import { getPeriodRange } from '../app/(portal)/kpi-team/_components/shared';

process.env.TZ = 'Asia/Jakarta';

let lulus = 0, gagal = 0;
function ok(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok    ${nama}`); }
  else { gagal++; console.log(`  GAGAL ${nama}`); }
}

const kini = new Date();
const thn = kini.getFullYear();
const bln = String(kini.getMonth() + 1).padStart(2, '0');
const akhirBulan = String(new Date(thn, kini.getMonth() + 1, 0).getDate()).padStart(2, '0');

ok('tengah malam WIB tetap tanggal itu', tanggalLokal(new Date(2026, 10, 1)) === '2026-11-01');
ok('pukul 06.00 WIB tidak mundur ke kemarin', tanggalLokal(new Date(2026, 10, 29, 6)) === '2026-11-29');
ok('tanpa argumen = hari ini', tanggalLokal() === `${thn}-${bln}-${String(kini.getDate()).padStart(2, '0')}`);

const bulanIni = getPeriodRange('Bulan Ini');
ok('Bulan Ini mulai tanggal 1', bulanIni.start === `${thn}-${bln}-01`);
ok('Bulan Ini berakhir di hari terakhir bulan', bulanIni.end === `${thn}-${bln}-${akhirBulan}`);
const tahunIni = getPeriodRange('1 Tahun');
ok('1 Tahun: 1 Jan - 31 Des', tahunIni.start === `${thn}-01-01` && tahunIni.end === `${thn}-12-31`);
ok('periode sebelumnya tahun lalu utuh', tahunIni.prevStart === `${thn - 1}-01-01` && tahunIni.prevEnd === `${thn - 1}-12-31`);
const minggu = getPeriodRange('Minggu Ini');
ok('Minggu Ini mulai hari Senin', new Date(`${minggu.start}T00:00:00`).getDay() === 1);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
