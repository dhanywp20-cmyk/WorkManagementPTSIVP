import { readFileSync } from 'node:fs';
import { batasPeriode, hitungKpiSales, hitungNada, susunMinggu, susunPermintaan, type SumberSales } from '../lib/ringkasan-sales';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const HARI_INI = '2026-12-11';
const j = (id: string, o: Partial<SumberSales['jadwal'][number]>) => ({ id, batch_id: null, project_name: `P${id}`, category: 'Demo Product', status: 'pending', routing_status: null, assign_name: 'Andi', due_date: HARI_INI, due_time: '09:00:00', created_at: '2026-12-01T02:00:00Z', ...o });
const sumber: SumberSales = {
  jadwal: [
    j('1', { due_date: '2026-12-09' }),
    j('2', { routing_status: 'supervisor_assign', assign_name: null, due_date: '2026-12-12' }),
    j('3', { status: 'done', due_date: '2026-12-08' }),
    j('4a', { batch_id: 'b1', due_date: '2026-12-15', created_at: '2026-12-10T01:00:00Z' }),
    j('4b', { batch_id: 'b1', due_date: '2026-12-16', created_at: '2026-12-10T01:00:00Z' }),
    j('5', { status: 'cancelled' }),
    j('6', { status: 'done', due_date: '2026-06-01', created_at: '2026-05-20T00:00:00Z' }),
  ],
  desain: [
    { id: 'd1', project_name: 'RS', status: 'approved', routing_status: null, assign_name: null, ivp_assignee: 'Dimas', due_date: '2026-12-01T00:00:00Z', created_at: '2026-11-20T00:00:00Z' },
    { id: 'd2', project_name: 'Kantor', status: 'completed', routing_status: null, assign_name: null, ivp_assignee: null, due_date: null, created_at: '2026-12-05T00:00:00Z' },
  ],
  review: [
    { id: 'r1', project_name: 'Hotel', review_category: 'Demo Product', assign_name: 'Rizal', created_at: '2026-12-10T00:00:00Z' },
    { id: 'r2', project_name: 'Kampus', review_category: 'BAST', assign_name: 'Rizal', created_at: '2026-10-01T00:00:00Z' },
  ],
  tiket: [
    { id: 't1', project_name: 'Sekolah', issue_case: 'Mati', status: 'Overdue', routing_status: null, assign_name: 'Andi', date: '2026-12-02', created_at: '2026-12-02T00:00:00' },
    { id: 't2', project_name: 'Toko', issue_case: 'Suara', status: 'Solved', routing_status: null, assign_name: 'Andi', date: '2026-11-01', created_at: '2026-11-01T00:00:00' },
  ],
};

console.log('\n1. Periode');
cek('30 hari = 30 tanggal termasuk hari ini', batasPeriode('30', HARI_INI) === '2026-11-12');
cek('semua = tanpa batas', batasPeriode('semua', HARI_INI) === '');

console.log('\n2. Angka ringkasan');
const k30 = hitungKpiSales(sumber, batasPeriode('30', HARI_INI));
cek('jadwal multi-hari dihitung 1, batal tidak dihitung', k30.jadwal.total === 4 && k30.jadwal.aktif === 3 && k30.jadwal.selesai === 1, JSON.stringify(k30.jadwal));
cek('design project per status', k30.desain.total === 2 && k30.desain.proses === 1 && k30.desain.selesai === 1);
cek('review & tiket ikut periode', k30.review.total === 1 && k30.review.demo === 1 && k30.tiket.total === 1 && k30.tiket.aktif === 1);
const kSemua = hitungKpiSales(sumber, '');
cek('semua data: seluruh baris', kSemua.jadwal.total === 5 && kSemua.review.total === 2 && kSemua.tiket.total === 2);

console.log('\n3. Status permintaan');
const daftar = susunPermintaan(sumber, batasPeriode('30', HARI_INI), HARI_INI);
const nada = hitungNada(daftar);
cek('terlambat ditaruh paling atas', daftar[0].nada === 'telat' && daftar.slice(0, nada.telat).every(b => b.nada === 'telat'));
cek('jadwal lewat tanggal = terlambat 2 hari', daftar.some(b => b.kunci === 'j:1' && b.status === 'Terlambat 2 hari'));
cek('jadwal menunggu SPV', daftar.some(b => b.kunci === 'j:2' && b.nada === 'tunggu' && b.langkah === 'Menunggu SPV memilih PIC'));
cek('desain lewat target = terlambat', daftar.some(b => b.kunci === 'd:d1' && b.nada === 'telat' && b.pic === 'Dimas'));
cek('tiket overdue = terlambat', daftar.some(b => b.kunci === 't:t1' && b.nada === 'telat'));
cek('jadwal multi-hari 1 baris', daftar.filter(b => b.kunci.startsWith('j:4')).length === 1 && daftar.some(b => b.langkah.includes('(2 hari)')));
cek('yang selesai di luar periode & yang batal tidak tampil', !daftar.some(b => ['j:6', 'j:5', 't:t2', 'r:r2'].includes(b.kunci)));
cek('urutan nada telat → tunggu → proses → selesai', daftar.every((b, i) => i === 0 || ['telat', 'tunggu', 'proses', 'selesai'].indexOf(daftar[i - 1].nada) <= ['telat', 'tunggu', 'proses', 'selesai'].indexOf(b.nada)));

console.log('\n4. Jadwal per minggu');
const minggu = susunMinggu(sumber.jadwal, '2026-12-07');
cek('Senin–Sabtu tampil, Minggu hanya bila ada jadwal', minggu.length === 6 && minggu[0].label === 'Sen 7' && minggu[5].label === 'Sab 12');
cek('jadwal batal tidak tampil', !minggu.some(h => h.acara.some(a => a.kunci === '5')));
cek('jadwal masuk ke harinya dengan jam', minggu[2].acara.length === 1 && minggu[5].acara[0].jam === '09:00' && minggu[4].acara.length === 0);

console.log('\n5. Terpasang di Beranda');
const dasbor = readFileSync('app/(portal)/dashboard/_components/widgets/PermissionAwareDashboard.tsx', 'utf8');
cek('tombol Beranda | Ringkasan hanya untuk guest/sales tanpa Analytics', /adaRingkasan = !canAccessAnalytics\(currentUser\) && hasSalesAnalyticsData\(currentUser\)/.test(dasbor) && /kunci: 'ringkasan', label: 'Ringkasan'/.test(dasbor));
cek('Beranda tetap bawaan, Ringkasan hanya saat dipilih', /adaRingkasan && tampilan === 'ringkasan' \?/.test(dasbor) && /useState<Tampilan>\('beranda'\)/.test(dasbor));
const sumberData = readFileSync('app/(portal)/dashboard/_components/ringkasan/useSumberSales.ts', 'utf8');
cek('hemat egress: kolom dipilih, dibatasi, di-cache', !/select\('\*'\)/.test(sumberData) && (sumberData.match(/\.limit\(BATAS_BARIS\)/g) ?? []).length === 4 && (sumberData.match(/ingat\(/g) ?? []).length === 4);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
