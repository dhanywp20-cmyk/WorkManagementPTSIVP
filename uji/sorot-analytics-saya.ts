import { readFileSync } from 'node:fs';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const D = 'app/(portal)/dashboard/_components/';
const w = readFileSync(`${D}sales/AngkaSales.tsx`, 'utf8');
const css = bacaGaya();

cek('kotak Analytics Saya bisa diklik membuka menunya', /<button type="button" onClick=\{onBuka\}/.test(w) && ['reminder-schedule', 'request-design-project', 'form-bast', 'ticket-troubleshooting', 'project-progress'].every(m => w.includes(`{...ubin('${m}', `) && w.includes(`hasMenu(user, '${m}')`)));
cek('label jumlah tampil di pojok kotak', /className="bb-stat-pil" data-nada=\{perhatian\.nada\}/.test(w));
cek('Schedule: lewat tanggal = merah, lalu aktif', /perlu\(angka\.jadwal\.lewat, 'lewat tanggal', 'merah'\) \?\? perlu\(angka\.jadwal\.aktif, 'aktif'\)/.test(w));
cek('Design: pending dulu, lalu diproses', /perlu\(angka\.desain\.pending, 'pending'\) \?\? perlu\(angka\.desain\.proses, 'diproses'\)/.test(w));
cek('Ticket: lewat tenggat = merah, lalu aktif', /perlu\(angka\.tiket\.telat, 'lewat tenggat', 'merah'\) \?\? perlu\(angka\.tiket\.terbuka, 'aktif'\)/.test(w));
cek('Form Review: jumlah yang belum dinilai', /perlu\(angka\.review\.belum, 'belum dinilai'\)/.test(w));
cek('data yang belum termuat tidak ditulis 0', /\{gagal \? '—' : value\}/.test(w) && /\{gagal \? '—' : s\.value\}/.test(w));
cek('tidak ada yang terbuka = ✓ Selesai (hijau)', /data-nada="hijau">✓ Selesai/.test(w));
cek('gaya: bingkai & warna lembut per tingkat, tanpa warna mentah inline di kotak', /\.bb-stat\[data-perhatian="kuning"\] \{[^}]*border-color/.test(css) && /\.bb-stat\[data-perhatian="merah"\]/.test(css) && !/style=\{\{ background: '#ffffff'/.test(w));
cek('kartu sales & agenda memakai satu sumber data (hemat egress)', !/supabase/.test(w) && ['sales/KartuRequestBerjalan.tsx', 'sales/KartuAktivitas.tsx', 'sales/AngkaSales.tsx'].every(k => /useDataSales\(user\)/.test(readFileSync(`${D}${k}`, 'utf8'))) && /ambilDataSales\(user\)/.test(readFileSync(`${D}workcenter/tugas-sales.ts`, 'utf8')) && /ingat\(kunciData\(user\)/.test(readFileSync(`${D}sales/data-sales.ts`, 'utf8')));

const chip = readFileSync('components/ui/ChipVersi.tsx', 'utf8');
cek('chip versi hanya menampilkan versi, tanpa kode commit', /v\{VERSI\}/.test(chip) && !/KOMIT/.test(chip));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
