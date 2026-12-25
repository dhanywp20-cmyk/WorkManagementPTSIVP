import { readFileSync } from 'fs';
import { hitungTelatKPI, tenggatTiket, tiketLewatTenggat, type SetelanTenggat, type TiketTenggat } from '../lib/tiket/tenggat';
import { hitungSkorKPI, DEFAULT_KPI_SETTINGS, type KPIMember } from '../app/(portal)/kpi-team/_components/shared';
import { getDeadline, isTicketOverdue, type Ticket } from '../app/(portal)/ticketing/_components/shared';
import { barisFormulirKPI } from '../app/(portal)/kpi-team/_components/penilaian/ekspor-kpi';

let lulus = 0, gagal = 0;
const cek = (n: string, ok: boolean, c = '') => {
  if (ok) { lulus++; console.log(`  ok    ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${c ? ' - ' + c : ''}`); }
};
const KINI = Date.parse('2026-12-15T12:00:00Z');
const t = (id: string, status: string, created_at: string, solved: string[] = []): TiketTenggat =>
  ({ id, status, created_at, activity_logs: solved.map(s => ({ new_status: 'Solved', created_at: s })) });
const s = (ticket_id: string, o: Partial<SetelanTenggat>): SetelanTenggat => ({ ticket_id, due_date: null, due_hours: null, created_at: '2026-12-01T00:00:00+00:00', ...o });

console.log('\nTenggat tiket');
cek('bawaan 48 jam dari dibuat, stempel tanpa zona dibaca UTC', tenggatTiket(t('a', 'Call', '2026-12-10T00:00:00'), [])?.toISOString() === '2026-12-12T00:00:00.000Z');
cek('batas jam khusus dipakai', tenggatTiket(t('a', 'Call', '2026-12-10T00:00:00'), [s('a', { due_hours: 480 })])?.toISOString() === '2026-12-30T00:00:00.000Z');
cek('setelan terbaru menang bila ganda', tenggatTiket(t('a', 'Call', '2026-12-10T00:00:00'), [
  s('a', { due_hours: 480, created_at: '2026-12-10T01:00:00+00:00' }), s('a', { due_date: '2026-12-11T00:00:00+00:00', created_at: '2026-12-10T02:00:00+00:00' }),
])?.toISOString() === '2026-12-11T00:00:00.000Z');
cek('setelan tiket lain tidak ikut', tenggatTiket(t('a', 'Call', '2026-12-10T00:00:00'), [s('b', { due_hours: 1 })])?.toISOString() === '2026-12-12T00:00:00.000Z');

console.log('\nTelat untuk KPI');
const dinilai = (x: TiketTenggat, setelan: SetelanTenggat[] = []) => hitungTelatKPI([x], setelan, KINI);
cek('Solved lewat deadline tetap dihitung', dinilai(t('a', 'Solved', '2026-12-01T00:00:00', ['2026-12-09T00:00:00+00:00'])).selesaiTelat === 1);
cek('Solved sebelum deadline tidak dihitung', dinilai(t('a', 'Solved', '2026-12-01T00:00:00', ['2026-12-02T23:00:00+00:00'])).total === 0);
cek('baru sehari & belum selesai belum telat', dinilai(t('a', 'Call', '2026-12-14T00:00:00')).total === 0);
cek('lewat 48 jam & belum selesai = telat', dinilai(t('a', 'Call', '2026-12-12T00:00:00')).masihTelat === 1);
cek('deadline diperpanjang = tidak telat, walau statusnya Overdue', dinilai(t('a', 'Overdue', '2026-11-09T00:00:00'), [s('a', { due_date: '2026-12-19T00:00:00+00:00' })]).total === 0);
cek('Cancelled & Rejected tidak dinilai', hitungTelatKPI([t('a', 'Cancelled', '2026-01-01T00:00:00'), t('b', 'Rejected', '2026-01-01T00:00:00')], [], KINI).total === 0);
cek('dibuka lagi lalu Solved: memakai Solved terakhir', tiketLewatTenggat(t('a', 'Solved', '2026-12-01T00:00:00', ['2026-12-01T05:00:00+00:00', '2026-12-08T00:00:00+00:00']), [], KINI));

console.log('\nMenu Ticketing memakai aturan yang sama');
const tk = t('a', 'Solved', '2026-12-01T00:00:00', ['2026-12-09T00:00:00+00:00']) as unknown as Ticket;
cek('getDeadline & isTicketOverdue sama', getDeadline(tk, [])?.getTime() === tenggatTiket(tk, [])?.getTime() && isTicketOverdue(tk, []) === true);

console.log('\nSkor & ekspor Excel');
const m = (o: Partial<KPIMember> = {}): KPIMember => ({ id: 'u', name: 'A', team_type: 'T', jabatan: '', ticketsHandled: 11, ticketsSolved: 10, ticketsOverdue: 0,
  avgResolutionDays: 0, remindersAssigned: 0, remindersDone: 0, lcAttempts: 1, lcAvgScore: 85, lcPassed: 1, lcScores: [85], piketFilled: 16, ticketAvgResponseHours: 30,
  formReviewTotal: 6, formReviewLowRating: 0, techNotesApproved: 0, monthlyTickets: Array(12).fill(0), ...o });
const S = { ...DEFAULT_KPI_SETTINGS, ticketOverdueWeight: 0.2, bastWeight: 0.25, lcWeight: 0.3, rndWeight: 0.25 };
const skor = [0, 1, 2, 3, 4].map(n => hitungSkorKPI(m({ ticketsOverdue: n }), S).finalKPI);
cek('makin banyak telat makin rendah', skor.every((v, i) => i === 0 || v < skor[i - 1]), skor.join(','));
const anggota = [m(), m({ ticketsOverdue: 4 }), m({ ticketsHandled: 33, ticketsOverdue: 2, lcAttempts: 3, lcScores: [65, 73, 98], lcTahunan: { wajib: 3, lulus: 2, gagal: 1, tidakIkut: 0, faktor: 2 / 3 } })];
for (const a of anggota) {
  const baris = barisFormulirKPI(a, S, 'Jan–Des 2026');
  const total = baris.find(b => b[1] === 'TOTAL NILAI')!;
  const bobot = baris.filter(b => b[2] === 'Target').map(b => b[16]).filter((v): v is number => typeof v === 'number');
  cek(`total Excel = layar (${hitungSkorKPI(a, S).finalKPI}%) & bobot dari pengaturan`, total[17] === `${hitungSkorKPI(a, S).finalKPI}%` && bobot.join() === '0.2,0.3,0.25,0.25' && total[16] === '1.00');
  cek('letak baris formulir tidak bergeser', baris[8][0] === 'No' && baris[10][0] === 'I' && baris[31][0] === 'VI' && baris[36][1] === 'TOTAL NILAI');
}

console.log('\nSumber data');
const sumber = readFileSync('app/(portal)/kpi-team/_components/hooks/useSumberKpi.ts', 'utf8');
cek('nilai Demo & BAST dua-duanya diambil', /grade_product_knowledge\.not\.is\.null,grade_product_knowledge_bast\.not\.is\.null/.test(sumber));
cek('overdue KPI memakai aturan bersama', /hitungTelatKPI\(/.test(sumber) && !/t\.date < todayStr/.test(sumber));
cek('rekap LC tahunan terbuka untuk pimpinan', /admin_atau_full_access\(\) or public\.pimpinan_lihat_semua\(\)/.test(readFileSync('supabase/migrations/089_rekap_lc_pimpinan.sql', 'utf8')));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
