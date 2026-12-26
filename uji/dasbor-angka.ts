import { readFileSync } from 'node:fs';
import { susunKpi, type DataMentahKpi } from '../app/(portal)/kpi-team/_components/dasbor/susun-kpi';
import { hitungJadwal, hitungTiket, periodeSebelumnya } from '../app/(portal)/dashboard/_components/beranda/periode';
import { pekerjaanTerlambat } from '../lib/kpi/terlambat';
import { hitungWaktuTiket, teksDurasi } from '../lib/kpi/waktu-tiket';
import { hitungSla } from '../lib/tiket/sla';
import { tiketTerbuka } from '../lib/tiket/tenggat';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const KINI = new Date(2026, 11, 23, 10, 0, 0);
const stempel = (hari: number, jam = 9) => new Date(2026, 11, 23 + hari, jam, 0, 0).toISOString();
const tanpaZona = (iso: string) => iso.replace('Z', '');
const tgl = (hari: number) => { const d = new Date(2026, 11, 23 + hari); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

type Tiket = DataMentahKpi['tiket'][number];
const tiket = (id: string, status: string, umurHari: number, o: Partial<Tiket> = {}): Tiket => ({
  id, project_name: `Proyek ${id}`, status, assign_name: 'Andi Saputra', sales_division: 'IVP', date: tgl(-umurHari),
  created_at: tanpaZona(stempel(-umurHari)), product: 'Audio', activity_logs: [], overdue_settings: [], ...o,
});
type Jadwal = DataMentahKpi['jadwal'][number];
const jadwal = (id: string, due: string, status = 'pending', o: Partial<Jadwal> = {}): Jadwal => ({
  id, project_name: `Jadwal ${id}`, assign_name: 'Andi Saputra', assigned_to: 'andi', status, category: 'Training', due_date: due, due_time: '09:00', product: null, batch_id: null, ...o,
});
const mentah = (o: Partial<DataMentahKpi> = {}): DataMentahKpi => ({
  scope: { kind: 'admin' }, tiket: [], jadwal: [], libur: [], piketMinggu: [], unit: [], pengguna: [], quiz: [], ...o,
});

console.log('\nTiket terlambat dihitung dari tenggat, bukan dari status');
const k1 = susunKpi(mentah({ tiket: [
  tiket('lama', 'Pending', 5), tiket('baru', 'Call', 1), tiket('status', 'Overdue', 4), tiket('beres', 'Solved', 9), tiket('batal', 'Cancelled', 30), tiket('tolak', 'Rejected', 30),
  tiket('longgar', 'Call', 5, { overdue_settings: [{ ticket_id: 'longgar', due_date: null, due_hours: 480, created_at: null }] }),
] }), KINI);
const t1 = pekerjaanTerlambat(k1.deret, tgl(0));
cek('lewat 48 jam terhitung walau statusnya belum Overdue', t1.tiket === 2 && t1.daftar.some(x => x.id === 'lama'));
cek('tenggat khusus tiket dihormati', !t1.daftar.some(x => x.id === 'longgar'));
cek('batal & ditolak bukan tiket terbuka', k1.tickets.open === 4 && t1.aktif === 4 && !tiketTerbuka('Rejected') && !tiketTerbuka('Cancelled') && tiketTerbuka('Call'));
cek('urut dari yang paling lama terlambat, lengkap dengan lamanya', t1.daftar[0].id === 'lama' && t1.daftar[0].hari === 3);

console.log('\nJadwal terlambat: keadaan sekarang, satu jadwal beberapa hari dihitung sekali');
const k2 = susunKpi(mentah({ jadwal: [
  jadwal('tua', tgl(-60)), jadwal('esok', tgl(1)), jadwal('ini', tgl(0)), jadwal('ok', tgl(-3), 'done'), jadwal('btl', tgl(-3), 'cancelled'),
  ...[-4, -3, -2].map(n => jadwal(`a${n}`, tgl(n), 'pending', { batch_id: 'B1' })),
  ...[-1, 0, 1].map(n => jadwal(`b${n}`, tgl(n), 'pending', { batch_id: 'B2' })),
] }), KINI);
const t2 = pekerjaanTerlambat(k2.deret, tgl(0));
cek('jadwal lebih tua dari periode tetap terhitung', t2.daftar.some(x => x.id === 'tua' && x.hari === 60));
cek('jadwal 3 hari yang lewat = 1, yang masih berjalan = 0', t2.jadwal === 2 && t2.daftar.filter(x => x.proyek.includes('a-')).length === 1);
cek('jumlah aktif tidak menghitung selesai & batal', t2.aktif === 5);
const alur = hitungJadwal(k2.deret, tgl(-6), tgl(0), tgl(0));
cek('grafik jadwal memakai hitungan per jadwal yang sama', alur.total === 4 && alur.selesai === 1 && alur.terlambat === 1 && alur.berjalan === 2 && alur.titik.reduce((n, p) => n + p.total, 0) === 4);

console.log('\nWaktu penyelesaian tiket');
const selesai = (id: string, umur: number, jam: number, o: Partial<Tiket> = {}) => {
  const buat = new Date(stempel(-umur)).getTime();
  return tiket(id, 'Solved', umur, { activity_logs: [{ new_status: 'Call', created_at: new Date(buat + 36e5).toISOString() }, { new_status: 'Solved', created_at: new Date(buat + jam * 36e5).toISOString() }], ...o });
};
const k3 = susunKpi(mentah({ tiket: [selesai('a', 6, 6), selesai('b', 6, 30), selesai('c', 8, 96), selesai('d', 40, 24 * 9), tiket('e', 'Solved', 5), selesai('f', 0, 0.5)] }), KINI);
const w = hitungWaktuTiket(k3.deret, tgl(-29), tgl(0), tgl(0));
cek('dihitung dari dibuat sampai Solved, menurut tanggal selesai', w.selesai === 4 && w.median === 18 && Math.round(w.rata!) === 33);
cek('tepat waktu = selesai sebelum tenggat 48 jam', w.tepat === 3 && w.persenTepat === 75);
cek('sebaran lengkap dan jumlahnya sama', w.sebaran.map(x => x.jumlah).join() === '2,1,1,0' && w.sebaran.reduce((n, x) => n + x.jumlah, 0) === w.selesai);
cek('tiket selesai tanpa catatan waktu disebutkan, tidak dikira 0 hari', w.tanpaCatatan === 1);
cek('selesai hari ini memakai tanggal setempat', w.hariIni === 1 && k3.tickets.resolvedToday === 1);
cek('rata-rata KPI tidak lagi selalu 0 hari', k3.tickets.avgResolutionDays > 0);
const nihil = hitungWaktuTiket(undefined, tgl(-6), tgl(0), tgl(0));
cek('tanpa data: kosong, bukan 0 atau NaN', nihil.median === null && nihil.persenTepat === null && nihil.selesai === 0);
cek('durasi mudah dibaca', teksDurasi(0.5) === '30 menit' && teksDurasi(6) === '6 jam' && teksDurasi(60) === '2,5 hari');

console.log('\nTanggal tiket');
const malam = tiket('mlm', 'Call', 0, { created_at: tanpaZona(new Date(2026, 11, 23, 1, 0, 0).toISOString()) });
cek('stempel tanpa zona dibaca UTC lalu diubah ke tanggal setempat', susunKpi(mentah({ tiket: [malam] }), KINI).deret!.tiket[0].t === tgl(0));
cek('tren bulanan tanpa tiket batal & ditolak', k1.tickets.monthlyTickets.reduce((n, v) => n + v, 0) === 5);
cek('SLA tanpa catatan aktivitas tidak bergeser 7 jam', hitungSla({ status: 'Pending', priority: 'Medium', created_at: '2026-12-23T00:00:00' }, Date.parse('2026-12-23T04:00:00Z'))?.sisaJam === 20);

console.log('\nPiket: satu petugas per hari');
const pic = (nama: string, team = 'Team PTS IVP') => ({ user_id: `u-${nama}`, name: nama, team_type: team });
const baris = (id: string, hari: number, p: ReturnType<typeof pic> | null, tamu = 0) => ({ id, day_date: tgl(hari), pic: p, pic_ivp_name: p?.team_type === 'Team PTS IVP' ? p.name : null, pic_ump_name: p?.team_type === 'Team PTS UMP' ? p.name : null, pic_mvi_name: null, piket_tamu_detail: Array.from({ length: tamu }, (_, i) => ({ id: `${id}-${i}` })) });
const piketMinggu = [baris('p1', -2, pic('Andi')), baris('p2', -1, pic('Budi', 'Team PTS UMP')), baris('p3', 0, pic('Citra', 'Team PTS UMP'), 2), baris('p4', 1, pic('Dodi')), baris('p5', 2, null)];
const p1 = susunKpi(mentah({ piketMinggu }), KINI).piket;
cek('petugas hari ini beserta timnya', p1.hariIni?.nama === 'Citra' && p1.hariIni.tim === 'Team PTS UMP' && !p1.libur);
cek('daftar Senin–Jumat', p1.minggu.length === 5 && p1.minggu[2].hariIni && p1.minggu[4].nama === null);
cek('tamu hari ini = tamu pada jadwal hari ini', p1.kegiatanToday === 2);
const p2 = susunKpi(mentah({ piketMinggu, libur: [{ date: tgl(0) }, { date: tgl(1) }] }), KINI).piket;
cek('hari libur: tidak ada petugas, bukan "belum diisi"', p2.libur && p2.hariIni === null);
cek('hari libur tidak ditagih sebagai hari kerja', p2.weekTotal === 3 && p2.weekFilled === 2);

console.log('\nPeriode sebelumnya');
const lalu = periodeSebelumnya('30', { tiket: [{ t: '2026-09-01', s: 'Solved' }], jadwal: [] }, KINI);
cek('30 hari dibanding 30 hari sebelumnya, tanpa tumpang tindih', lalu?.mulai === '2026-10-25' && lalu.akhir === '2026-11-23');
cek('tidak dibandingkan bila data belum ada pada periode itu', periodeSebelumnya('90', { tiket: [{ t: '2026-09-01', s: 'Solved' }], jadwal: [] }, KINI) === null);
cek('semua data & tahun pertama tidak punya pembanding', periodeSebelumnya('semua', { tiket: [{ t: '2024-01-01', s: 'Solved' }], jadwal: [] }, KINI) === null && periodeSebelumnya('tahun', { tiket: [{ t: '2026-02-01', s: 'Solved' }], jadwal: [] }, KINI) === null);
cek('tahun ini dibanding tanggal yang sama tahun lalu', JSON.stringify(periodeSebelumnya('tahun', { tiket: [{ t: '2024-02-01', s: 'Solved' }], jadwal: [] }, KINI)) === JSON.stringify({ mulai: '2025-01-01', akhir: '2025-12-23' }));
cek('tiket ditolak tidak dihitung sebagai tiket masuk', hitungTiket({ tiket: [{ t: tgl(0), s: 'Rejected' }, { t: tgl(0), s: 'Call' }], jadwal: [] }, tgl(-6), tgl(0)).total === 1);

console.log('\nGagal memuat tidak ditampilkan sebagai nol');
const muat = baca('app/(portal)/kpi-team/_components/hooks/useMuatKPI.ts');
const isi = baca('app/(portal)/dashboard/_components/beranda/IsiBeranda.tsx');
cek('tiket, jadwal & bagian lain diperiksa errornya', /error/.test(muat) && /setGagal/.test(muat) && !/\?\? \[\], log:/.test(muat));
cek('dibaca bertahap sampai habis (server membatasi 1.000 baris)', (muat.match(/semuaBaris/g) ?? []).length >= 3);
cek('tiket yang dihapus tidak ikut', /not\('is_deleted', 'is', true\)/.test(muat));
cek('supervisor tanpa anggota tidak melihat data tim lain', /\.in\('assign_name', scope\.ptsMemberNames \?\? \[\]\)/.test(muat));
cek('dashboard menyebut bagian yang gagal dan menyediakan muat ulang', /Muat ulang/.test(baca('components/ui/PesanGagal.tsx')) && /<PesanGagal/.test(isi));

console.log('\nTidak memuat data yang tidak ditampilkan');
const platform = baca('app/analytics-dashboard/_components/useAnalyticsPlatform.ts');
cek('Command Center hanya dimuat saat ditampilkan', /if \(!perluRingkasan\) return;/.test(platform));
cek('riwayat audit lama yang tidak tampil sudah dibuang', !/useAuditKPI/.test(baca('app/(portal)/kpi-team/_components/dasbor/DashboardKPI.tsx')));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
