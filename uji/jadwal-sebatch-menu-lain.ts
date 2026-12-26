import { readFileSync } from 'fs';
import { satuPerJadwal, jumlahJadwal, kunciJadwal } from '../lib/jadwal/sebatch';

let gagal = 0;
const cek = (s: boolean, l: string) => { console.log(`${s ? 'OK  ' : 'GAGAL'}  ${l}`); if (!s) gagal++; };
const baca = (p: string) => readFileSync(p, 'utf8');

console.log('1. satuPerJadwal');
const hari = ['2026-12-09', '2026-12-05', '2026-12-14', '2026-12-08'];
const baris = [
  ...hari.map((d, i) => ({ id: `b${i}`, batch_id: 'B1', due_date: d, status: 'pending' })),
  { id: 's1', batch_id: null, due_date: '2026-12-01', status: 'done' },
  { id: 's2', batch_id: null, due_date: '2026-12-01', status: 'done' },
];
const unik = satuPerJadwal(baris);
const b = unik.find(x => x.batch_id === 'B1')!;
cek(unik.length === 3 && jumlahJadwal(baris) === 3, '4 hari 1 batch + 2 jadwal lepas = 3 jadwal');
cek(b.due_date === '2026-12-05' && b.tanggal_akhir === '2026-12-14' && b.jumlah_hari === 4, 'wakil batch = hari pertama, tanggal_akhir = hari terakhir');
cek(unik.find(x => x.id === 's1')!.jumlah_hari === 1 && unik.find(x => x.id === 's1')!.tanggal_akhir === '2026-12-01', 'jadwal lepas tetap 1 hari');
cek(kunciJadwal({ id: 's1', batch_id: null }) !== kunciJadwal({ id: 's2', batch_id: null }), 'jadwal tanpa batch tidak menyatu');
cek(satuPerJadwal([]).length === 0, 'daftar kosong aman');

console.log('\n2. Menu yang menghitung per jadwal');
const kpi = baca('app/(portal)/kpi-team/_components/hooks/useSumberKpi.ts');
cek(/satuPerJadwal\(reminders\.filter\(\(r\) => r\.assign_name === name\)\)/.test(kpi) && /created_at,batch_id'\)/.test(kpi), 'KPI per anggota: Reminder assigned/done per jadwal');
const dkpi = baca('app/(portal)/kpi-team/_components/dasbor/susun-kpi.ts');
cek(/const jadwalUnik = satuPerJadwal\(reminders\)/.test(dkpi) && /total:jadwalUnik\.length/.test(dkpi) && /\(r\.tanggal_akhir\?\?r\.due_date\)<today/.test(dkpi), 'Dashboard KPI: total/kategori/produk/terlambat per jadwal');
cek(/susunPekanTim\(kpi\?\.deret, anggota, hariIni, geser\)/.test(baca('app/(portal)/dashboard/_components/beranda/KartuPekanTim.tsx')), 'Dashboard: papan jadwal seminggu memakai hitungan per jadwal (uji/pekan-tim.ts)');
const req = baca('lib/jadwal/hitung-request.ts');
cek(/jumlahJadwal\(data/.test(req), 'hitungan Request Sales per jadwal');
cek(/hitungRequestSalesTertunda\(\)/.test(baca('app/(portal)/_kerangka/useJumlahPersetujuan.ts')) && /hitungRequestSalesTertunda\(\)/.test(baca('app/(portal)/dashboard/_components/beranda/useSorotanModul.ts')), 'badge sidebar & Beranda memakai hitungan yang sama');
cek(/grupJadwal\(data\.jadwal\)/.test(baca('lib/sales/ringkasan.ts')) && /hitungAngkaSales\(data/.test(baca('app/(portal)/dashboard/_components/sales/AngkaSales.tsx')), 'Analytics Saya per jadwal');
const an = baca('app/analytics-dashboard/_components/useAnalyticsPlatform.ts');
cek(/pendingReminders = jadwalUnik\.filter/.test(an) && /due_date === today\)/.test(an), 'Analytics Dashboard: pending per jadwal, jadwal hari ini tetap per hari');
const dg = ['tenggat', 'tiket', 'insight-mingguan'].map(n => baca(`app/api/cron/digest/_briefing/${n}.ts`)).join('\n');
cek(/for \(const r of satuPerJadwal\(daftar\)\)/.test(dg) && /satuPerJadwal\(\(rTahap/.test(dg) && /satuPerJadwal\(\(rLewat/.test(dg), 'digest: daftar per orang, eskalasi tahap & insight mingguan per jadwal');
const ana = baca('lib/integrasi/analisa.ts');
cek(/masihBerjalan/.test(ana) && /satuPerJadwal\(cek\('jadwal periode'/.test(ana), 'analisa: jadwal yang masih berjalan tidak dihitung terlambat');
cek(/satuPerJadwal\(\(data/.test(baca('lib/integrasi/aksi-baca.ts')) && /satuPerJadwal\(\(data/.test(baca('app/api/asisten/route.ts')), 'asisten: cari jadwal per jadwal');

console.log(gagal === 0 ? '\nLULUS' : `\n${gagal} GAGAL`);
process.exit(gagal ? 1 : 0);
