import { readFileSync } from 'node:fs';
import { susunJadwalMinggu, jumlahAcara, lokasiSingkat, type BarisJadwalMinggu } from '../lib/jadwal/minggu-sales';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const r = (id: string, o: Partial<BarisJadwalMinggu>): BarisJadwalMinggu => ({ id, project_name: 'PT Contoh', category: 'Demo Product', status: 'pending', assign_name: 'Andi', installer_name: null, address: 'Jl. Sudirman No. 1, Jakarta', due_date: '2026-12-08', due_time: '09:00:00', ...o });
const data = [
  r('1', {}),
  r('2', { assign_name: 'Rizal' }),
  r('3', { due_time: '14:00:00', project_name: 'RS Contoh', address: 'site kalimantan', status: 'done', assign_name: 'Dimas', installer_name: 'CV Pasang' }),
  r('4', { due_date: '2026-12-11', due_time: null, assign_name: null, address: null }),
  r('5', { due_date: '2026-12-11', status: 'cancelled' }),
  r('6', { due_date: '2026-12-13', category: 'Standby Event' }),
  r('7', { due_date: '2026-12-20' }),
];
const hari = susunJadwalMinggu(data, '2026-12-07');

console.log('\n1. Susunan minggu');
cek('Senin–Sabtu + Minggu karena ada jadwal', hari.length === 7 && hari[0].label === 'Sen 7' && hari[6].label === 'Min 13');
cek('Minggu tidak tampil bila kosong', susunJadwalMinggu(data.slice(0, 3), '2026-12-07').length === 6);
cek('jadwal di luar minggu tidak masuk', jumlahAcara(hari) === 4, String(jumlahAcara(hari)));

console.log('\n2. Satu kegiatan, beberapa anggota tim PTS');
const selasa = hari[1].acara;
cek('2 baris jadwal sama (jam, customer, lokasi) digabung', selasa.length === 2 && selasa[0].tim.join(',') === 'Andi,Rizal', JSON.stringify(selasa.map(a => a.tim)));
cek('urut jam', selasa[0].jam === '09:00' && selasa[1].jam === '14:00');
cek('installer ikut tampil & status selesai', selasa[1].installer[0] === 'CV Pasang' && selasa[1].selesai && !selasa[0].selesai);

console.log('\n3. Lokasi & data kosong');
cek('lokasi singkat = bagian sebelum koma', lokasiSingkat('Jl. Sudirman No. 1, Jakarta') === 'Jl. Sudirman No. 1' && selasa[0].alamat.includes('Jakarta'));
const jumat = hari[4].acara;
cek('jadwal batal tidak tampil', jumat.length === 1);
cek('tanpa jam/lokasi/tim tetap aman', jumat[0].jam === '' && jumat[0].lokasi === '' && jumat[0].tim.length === 0);

console.log('\n4. Terpasang di Beranda guest/sales');
const w = readFileSync('app/(portal)/dashboard/_components/widgets/Widgets.tsx', 'utf8');
cek('kartu hanya untuk akun tanpa Analytics & punya menu Request Schedule', /id: 'jadwal-minggu',\s+permission: \(u\) => !canAccessAnalytics\(u\) && hasMenu\(u, 'reminder-schedule'\), priority: 0\.8, size: 'lebar'/.test(w));
const kartu = readFileSync('app/(portal)/dashboard/_components/sales/JadwalMingguWidget.tsx', 'utf8');
cek('hemat egress: hanya minggu terpilih, kolom dipilih, dibatasi, di-cache', /\.gte\('due_date', mulai\)\.lte\('due_date', akhir\)/.test(kartu) && !/select\('\*'\)/.test(kartu) && /\.limit\(200\)/.test(kartu) && /ingat\(kunci/.test(kartu));
const isi = readFileSync('app/(portal)/dashboard/_components/sales/JadwalMingguIsi.tsx', 'utf8');
cek('lokasi & tim PTS tampil (ikon 📍 & 👥, alamat lengkap di tooltip)', /nama="📍"/.test(isi) && /nama="👥"/.test(isi) && /title=\{a\.alamat/.test(isi));
const dasbor = readFileSync('app/(portal)/dashboard/_components/widgets/PermissionAwareDashboard.tsx', 'utf8');
cek('tidak ada tab Ringkasan (satu menu Beranda)', !/Ringkasan/.test(dasbor));

console.log('\n5. Susunan Beranda rapat');
const css = bacaGaya();
cek('Agenda di kanan setinggi kartu utama; Tim & kalender minggu selebar halaman; Piket/Learning/Quiz di bawahnya', /<div className="bb-utama bb-atas">[\s\S]*widgetUtama\.map[\s\S]*<aside className="bb-samping bb-naik">\{panel\}<\/aside>\}\s*<\/div>\s*\{widgetLebar\.map\(.*\)\}\s*\{widgetKisi\.length > 0/.test(dasbor));
cek('Agenda setinggi kartu utama (tinggi 0 + min 100%)', /\.bb-utama\.bb-atas > \.bb-samping \{ height: 0; min-height: max\(100%, 210px\); \}/.test(css));
cek('laptop: kalender minggu, satu kolom per hari selebar sama (Opsi A pilihan pemilik)', /<div className="bb-jm-kalender/.test(isi) && /repeat\(\$\{hari\.length\}, minmax\(0, 1fr\)\)/.test(isi) && /<KalenderMinggu /.test(kartu));
cek('tiap jadwal jadi kartu: jam + status, customer, kegiatan, lokasi, tim PTS', /function KartuAcara[\s\S]*<Status selesai=[\s\S]*a\.customer[\s\S]*a\.kegiatan[\s\S]*<Lokasi a=\{a\} \/>\s*<Tim a=\{a\} \/>/.test(isi));
cek('kartu sempit & HP: daftar bertumpuk (container query pada lebar kartu)', /<ul className="bb-jm-hp/.test(isi) && /bb-jm`/.test(kartu) && /@container jadwal-minggu \(min-width: 860px\) \{\s*\.bb-jm-kalender \{ display: grid; \}/.test(css));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
