import { readFileSync } from 'node:fs';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const D = 'app/(portal)/dashboard/_components/';
const kepala = readFileSync(`${D}beranda/KepalaSuperApp.tsx`, 'utf8');
const agenda = readFileSync(`${D}workcenter/PanelAgenda.tsx`, 'utf8');
const sales = readFileSync(`${D}widgets/SalesAnalyticsWidget.tsx`, 'utf8');

cek('Modul di Beranda HP tidak mengulang menu yang sudah ada di nav bawah', /semua\.filter\(m => !tetap\.includes\(m\)\)/.test(kepala));
cek('tidak ada ubin "Semua modul" (sudah ada tombol Menu di nav bawah)', !/Semua modul/.test(kepala) && !/bukaMenuMobile/.test(kepala));
cek('baris angka JADWAL/TIKET/PROYEK dihapus (sudah ada di Agenda & Perlu ditindak)', !/label="JADWAL"/.test(kepala) && !/function Angka/.test(kepala));
cek('Agenda hari ini tetap ada di HP', /AGENDA HARI INI/.test(kepala));
cek('aksi cepat Agenda Saya hanya di desktop (HP sudah punya nav & tombol Request)', /className="hidden md:grid grid-cols-2 gap-1\.5 pt-3 mt-3/.test(agenda));
cek('pintasan Analytics Saya hanya di desktop', /className="hidden md:flex flex-wrap gap-2 mt-3 pt-3/.test(sales));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
