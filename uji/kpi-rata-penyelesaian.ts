import { readFileSync } from 'node:fs';
import { jamPenyelesaian, rataHariPenyelesaian, type TiketTenggat } from '../lib/tiket/tenggat';
import { hitungSkorKPI, teksRataPenyelesaian, DEFAULT_KPI_SETTINGS, type KPIMember } from '../app/(portal)/kpi-team/_components/shared';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const tiket = (status: string, created_at: string | null, solved: string[] = []): TiketTenggat =>
  ({ id: 'a', status, created_at, activity_logs: solved.map(s => ({ new_status: 'Solved', created_at: s })) });

console.log('\nLama penyelesaian satu tiket');
cek('dihitung dari dibuat sampai catatan Solved, stempel tanpa zona dibaca UTC', jamPenyelesaian(tiket('Solved', '2026-12-01T00:00:00', ['2026-12-03T12:00:00+00:00'])) === 60);
cek('dibuka lagi lalu selesai: memakai Solved terakhir', jamPenyelesaian(tiket('Solved', '2026-12-01T00:00:00', ['2026-12-02T00:00:00Z', '2026-12-05T00:00:00Z'])) === 96);
cek('tiket yang dibuka kembali belum dianggap selesai', jamPenyelesaian(tiket('Call', '2026-12-01T00:00:00', ['2026-12-02T00:00:00Z'])) === null);
cek('selesai tanpa catatan waktu tidak dikira 0', jamPenyelesaian(tiket('Solved', '2026-12-01T00:00:00')) === null);
cek('tanpa tanggal dibuat tidak dinilai', jamPenyelesaian(tiket('Solved', null, ['2026-12-02T00:00:00Z'])) === null);
cek('jam server yang mundur tidak menghasilkan angka minus', jamPenyelesaian(tiket('Solved', '2026-12-02T00:00:00', ['2026-12-01T23:00:00Z'])) === 0);

console.log('\nRata-rata per anggota');
const tigaTiket = [tiket('Solved', '2026-12-01T00:00:00', ['2026-12-02T00:00:00Z']), tiket('Solved', '2026-12-01T00:00:00', ['2026-12-06T00:00:00Z']), tiket('Solved', '2026-12-01T00:00:00')];
cek('hanya tiket bercatatan waktu yang dirata-rata', rataHariPenyelesaian(tigaTiket) === 3);
cek('tanpa tiket selesai: kosong, bukan 0', rataHariPenyelesaian([]) === null && rataHariPenyelesaian([tiket('Call', '2026-12-01T00:00:00')]) === null);
cek('selesai dalam hitungan jam tetap tampil', teksRataPenyelesaian(5 / 24) === '5 jam' && teksRataPenyelesaian(3) === '3 hari' && teksRataPenyelesaian(null) === '—');

console.log('\nSkor KPI');
const anggota = (avgResolutionDays: number | null): KPIMember => ({
  id: 'u', name: 'A', team_type: 'T', jabatan: '', ticketsHandled: 10, ticketsSolved: 9, ticketsOverdue: 1, avgResolutionDays,
  remindersAssigned: 0, remindersDone: 0, lcAttempts: 1, lcAvgScore: 85, lcPassed: 1, lcScores: [85], piketFilled: 4, ticketAvgResponseHours: 2,
  formReviewTotal: 3, formReviewLowRating: 0, techNotesApproved: 1, monthlyTickets: Array(12).fill(0),
});
cek('rata-rata hari tidak mengubah skor', [null, 0, 3, 40].every(h => JSON.stringify(hitungSkorKPI(anggota(h), DEFAULT_KPI_SETTINGS)) === JSON.stringify(hitungSkorKPI(anggota(0), DEFAULT_KPI_SETTINGS))));

console.log('\nPemakaian');
const sumber = baca('app/(portal)/kpi-team/_components/hooks/useSumberKpi.ts');
cek('KPI Team memakai aturan bersama, bukan tanggal tiket', /avgResolutionDays: rataHariPenyelesaian\(tSol\)/.test(sumber) && !/new Date\(t\.date/.test(sumber));
cek('dashboard memakai aturan yang sama', /jamPenyelesaian\(t\)/.test(baca('app/(portal)/kpi-team/_components/dasbor/susun-kpi.ts')));
cek('anggota tanpa data selalu di urutan akhir', /sortKey === 'avgDays' && \(a\.avgResolutionDays === null/.test(baca('app/(portal)/kpi-team/_components/hooks/useKpiTeam.tsx')));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
