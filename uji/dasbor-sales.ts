import { readFileSync } from 'node:fs';
import { DATA_SALES_KOSONG, gabungDataSales, menungguReviewSaya, type DataSales, type DesainSales, type JadwalSales, type ReviewSales, type TiketSales } from '../lib/sales/data';
import { aktivitasBulanan, grupJadwal, hitungAngkaSales } from '../lib/sales/ringkasan';
import { requestBerjalan } from '../lib/sales/berjalan';
import { ringkasTimSales } from '../lib/sales/tim';

process.env.NEXT_PUBLIC_SUPABASE_URL ??= 'https://contoh.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??= 'contoh';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info); } };
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const D = 'app/(portal)/dashboard/_components/';

const HARI = '2026-12-23';
const KINI = Date.parse('2026-12-23T03:00:00Z');
const jadwal = (id: string, due: string | null, o: Partial<JadwalSales> = {}): JadwalSales => ({ id, batch_id: null, project_name: `Proyek ${id}`, status: 'pending', due_date: due, assign_name: 'Andi', ...o });
const tiket = (id: string, dibuat: string, o: Partial<TiketSales> = {}): TiketSales => ({ id, project_name: `Proyek ${id}`, status: 'Pending', created_at: dibuat, assign_name: null, ...o });
const desain = (id: string, status: string, o: Partial<DesainSales> = {}): DesainSales => ({ id, project_name: `Proyek ${id}`, status, created_at: '2026-12-01T03:00:00Z', ...o });
const review = (id: string, nilai: Partial<ReviewSales> = {}): ReviewSales => ({
  id, project_name: `Proyek ${id}`, review_category: 'Demo Product', created_at: '2026-11-01T03:00:00Z', grade_product_knowledge: null, grade_product_knowledge_bast: null, grade_training_customer: null, ...nilai,
});
const isi = (o: Partial<DataSales>): DataSales => ({ ...DATA_SALES_KOSONG, ...o });

const jalankan = async () => {
  console.log('\nJadwal beberapa hari');
  const batch = [jadwal('a1', '2026-12-22', { batch_id: 'A', status: 'done' }), jadwal('a2', '2026-12-24', { batch_id: 'A' })];
  cek('hari pertama selesai tidak menutup jadwal yang masih berjalan', grupJadwal(batch)[0].keadaan === 'aktif');
  cek('jadwal dihitung satu kali', hitungAngkaSales(isi({ jadwal: batch }), HARI, KINI).jadwal.total === 1);
  cek('belum lewat selama hari terakhir belum lewat', hitungAngkaSales(isi({ jadwal: batch }), HARI, KINI).jadwal.lewat === 0);
  cek('seluruh hari batal = tidak dihitung', hitungAngkaSales(isi({ jadwal: [jadwal('b', HARI, { status: 'cancelled' })] }), HARI, KINI).jadwal.total === 0);

  console.log('\nAngka kartu');
  const a = hitungAngkaSales(isi({
    jadwal: [jadwal('j1', '2026-12-20'), jadwal('j2', '2026-12-28'), jadwal('j3', '2026-12-01', { status: 'done' })],
    tiket: [
      tiket('t1', '2026-12-15T03:00:00Z'), tiket('t2', '2026-12-22T20:00:00Z'),
      tiket('t3', '2026-12-15T03:00:00Z', { overdue_settings: { ticket_id: 't3', due_date: '2026-12-30T00:00:00Z', due_hours: null } }),
      tiket('t4', '2026-12-01T03:00:00Z', { status: 'Solved' }), tiket('t5', '2026-12-01T03:00:00Z', { status: 'Cancelled' }), tiket('t6', '2026-12-01T03:00:00Z', { status: 'Rejected' }),
    ],
    desain: [desain('d1', 'pending'), desain('d2', 'approved'), desain('d3', 'in_progress'), desain('d4', 'completed'), desain('d5', 'rejected')],
    review: [review('r1'), review('r2', { grade_product_knowledge: 5 }), review('r3', { review_category: 'BAST', grade_product_knowledge_bast: 4 })],
    proyek: [{ id: 'p1', nama: 'P1', status: 'active', target_date: '2026-12-10' }, { id: 'p2', nama: 'P2', status: 'done', target_date: '2026-12-10' }],
  }), HARI, KINI);
  cek('jadwal aktif, lewat tanggal, dan selesai', a.jadwal.total === 3 && a.jadwal.aktif === 2 && a.jadwal.lewat === 1 && a.jadwal.selesai === 1, a.jadwal);
  cek('tiket ditolak & dibatalkan tidak dihitung', a.tiket.total === 4 && a.tiket.terbuka === 3 && a.tiket.selesai === 1, a.tiket);
  cek('tiket lewat tenggat memakai 48 jam atau tenggat khusus, bukan status Overdue', a.tiket.telat === 1, a.tiket);
  cek('desain: approved terhitung diproses, ditolak tidak dihitung', a.desain.total === 4 && a.desain.pending === 1 && a.desain.proses === 2, a.desain);
  cek('review yang belum dinilai disebutkan', a.review.belum === 1 && a.review.demo === 2 && a.review.bast === 1, a.review);
  cek('proyek selesai tidak dianggap terlambat', a.proyek.terlambat === 1 && a.proyek.berjalan === 1 && a.proyek.selesai === 1, a.proyek);

  console.log('\nReview internal');
  const r = { status: 'pending', routing_status: 'internal_review', internal_sales_id: 'u1', internal_sales_id_2: 'u2' };
  cek('peninjau pertama & kedua sama-sama ditagih', menungguReviewSaya(r, 'u1') && menungguReviewSaya(r, 'u2'));
  cek('yang sudah menyetujui tidak ditagih lagi', !menungguReviewSaya({ ...r, internal_approved_at: 'x' }, 'u1') && menungguReviewSaya({ ...r, internal_approved_at: 'x' }, 'u2'));
  cek('orang lain, tahap lain, dan request yang batal tidak ditagih', !menungguReviewSaya(r, 'u3') && !menungguReviewSaya({ ...r, routing_status: 'admin_review' }, 'u1') && !menungguReviewSaya({ ...r, status: 'cancelled' }, 'u1'));

  console.log('\nRequest berjalan');
  const b = requestBerjalan({
    jadwal: [jadwal('j1', '2026-12-20'), jadwal('j2', '2026-12-24'), jadwal('j3', '2026-12-28', { assign_name: null, routing_status: 'admin_review' }), jadwal('j4', HARI), jadwal('j5', '2026-12-01', { status: 'done' })],
    tiket: [tiket('t1', '2026-12-22T20:00:00Z', { status: 'Onsite', assign_name: 'Budi' }), tiket('t2', '2026-12-22T20:00:00Z', { status: 'Waiting Approval' }), tiket('t3', '2026-12-01T03:00:00Z', { status: 'Solved' })],
    desain: [desain('d1', 'pending'), desain('d2', 'approved', { assign_name: 'Citra' }), desain('d3', 'completed')],
  }, HARI, KINI);
  const cari = (id: string) => b.find(x => x.id === id);
  cek('yang selesai tidak tampil', b.length === 8 && !cari('j5') && !cari('t3') && !cari('d3'), b.length);
  cek('yang lewat tenggat paling atas', b[0].id === 'j1' && b[0].waktu === 'Lewat 3 hari' && b[0].status === 'Belum ditandai selesai', b[0]);
  cek('tahap mengikuti keadaan sebenarnya', cari('j3')?.tahap === 1 && cari('j2')?.tahap === 2 && cari('j4')?.tahap === 3 && cari('t1')?.tahap === 3 && cari('t2')?.tahap === 1 && cari('d1')?.tahap === 1 && cari('d2')?.tahap === 2);
  cek('petugas yang belum ada tidak dikarang', cari('j3')?.petugas === null && cari('t1')?.petugas === 'Budi');
  cek('waktu terbaca', cari('j4')?.waktu === 'Hari ini' && cari('j2')?.waktu === 'Besok' && cari('d1')?.waktu === 'Tanpa tenggat');
  cek('setiap baris membuka datanya sendiri', b.every(x => x.url.endsWith(`?open=${x.id}`)));

  console.log('\nAktivitas enam bulan');
  const m = aktivitasBulanan(isi({
    jadwal: [jadwal('x1', '2026-12-31', { batch_id: 'X' }), jadwal('x2', '2027-01-02', { batch_id: 'X' }), jadwal('x3', '2026-05-01')],
    tiket: [tiket('y1', '2026-11-30T18:30:00Z', { status: 'Solved', activity_logs: [{ new_status: 'Solved', created_at: '2026-12-01T18:30:00Z' }] })],
    desain: [desain('z1', 'completed', { created_at: '2026-07-05T03:00:00Z' }), desain('z2', 'rejected')],
  }), HARI);
  cek('enam bulan berurutan sampai bulan ini', m.bulan.map(x => x.kunci).join() === '2026-07,2026-08,2026-09,2026-10,2026-11,2026-12');
  cek('jadwal lintas bulan dihitung sekali, di luar rentang tidak ikut', m.bulan[5].jadwal === 1 && m.total === 3, m);
  cek('lama penyelesaian dari catatan Solved', m.medianTiketJam === 24 && m.tiketSelesai === 1);

  console.log('\nTim');
  const tim = [{ id: 'u1', username: 'andi', full_name: 'Andi Putra' }, { id: 'u2', username: 'budi', full_name: 'Budi, S.T.' }];
  const t = ringkasTimSales(tim, {
    jadwal: [jadwal('k1', '2026-12-20', { sales_user_id: 'u1' }), jadwal('k2', '2026-12-25', { sales_name: 'budi, s.t. ' }), jadwal('k3', '2026-12-10', { status: 'done', created_by: 'andi' }), jadwal('k4', '2026-12-25', { sales_name: 'Orang Lain' })],
    tiket: [tiket('l1', '2026-12-22T20:00:00Z', { sales_user_id: 'u2', sales_name: 'Andi Putra' })],
    desain: [desain('n1', 'pending', { requester_id: 'u1' })],
  }, HARI, '2026-11-23', KINI);
  const andi = t.find(x => x.id === 'u1')!, budi = t.find(x => x.id === 'u2')!;
  cek('milik setiap orang dihitung sekali, id didahulukan dari nama', andi.jadwal === 1 && andi.desain === 1 && andi.tiket === 0 && budi.tiket === 1 && budi.jadwal === 1, t);
  cek('lewat tenggat dan selesai per orang', andi.terlambat === 1 && andi.selesai === 1 && budi.terlambat === 0, t);
  cek('milik orang di luar tim tidak ikut', t.reduce((n, x) => n + x.jadwal, 0) === 2);
  cek('yang perlu perhatian lebih dulu', t[0].id === 'u1');

  console.log('\nData yang gagal dimuat');
  const lama = isi({ tiket: [tiket('t1', '2026-12-22T20:00:00Z')] });
  const susulan = gabungDataSales(lama, isi({ gagal: ['tiket'] }));
  cek('kegagalan penyegaran tidak mengosongkan data yang sudah ada', susulan.tiket.length === 1 && susulan.gagal.length === 0);
  cek('kegagalan pertama tetap dilaporkan', gabungDataSales(null, isi({ gagal: ['tiket'] })).gagal.join() === 'tiket');

  console.log('\nAgenda sales');
  const { agendaDitolak, agendaJadwalSales, agendaProyek, agendaReview } = await import('../app/(portal)/dashboard/_components/workcenter/tugas-sales');
  const { klausaPemilik, kumpulkanSumber } = await import('../app/(portal)/dashboard/_components/sales/data-sales');
  const agenda = agendaJadwalSales([...batch, jadwal('q1', '2026-12-20'), jadwal('q2', HARI), jadwal('q3', '2027-01-20')], HARI, '2026-12-28');
  cek('jadwal hari ini & 5 hari ke depan, satu item per jadwal', agenda.map(x => x.id).join() === 'jadwal-q2,jadwal-a2' && agenda[0].isToday && !agenda[1].isToday, agenda.map(x => x.id));
  cek('yang lewat tenggat tidak ditulis dua kali (sudah di Request berjalan)', !agenda.some(x => x.id === 'jadwal-q1'));
  cek('setiap item punya tautan', agenda.every(x => !!x.url));
  const alasan = { rejection_reason: 'Tanggal penuh' };
  const tolak = agendaDitolak({
    jadwal: [jadwal('v1', HARI, { status: 'cancelled', updated_at: '2026-12-20T03:00:00Z', ...alasan }), jadwal('v2', HARI, { status: 'cancelled', updated_at: '2026-10-01T03:00:00Z', ...alasan }), jadwal('v3', HARI, { status: 'cancelled', updated_at: '2026-12-20T03:00:00Z' })],
    tiket: [tiket('v4', '2026-12-20T03:00:00Z', { status: 'Rejected' })], desain: [desain('v5', 'rejected', { created_at: '2026-09-01T03:00:00Z' })],
  }, HARI);
  cek('penolakan tampil 14 hari lalu hilang', tolak.map(x => x.id).join() === 'tolak-jadwal-v1,tolak-tiket-v4', tolak.map(x => x.id));
  cek('alasan penolakan disebutkan', tolak[0].subtitle === 'Jadwal ditolak: Tanggal penuh');
  cek('sampai 3 penilaian ditampilkan satu per satu dengan tautan', agendaReview([review('w1'), review('w2')]).map(x => x.url).join() === '/form-review?open=w1,/form-review?open=w2');
  const banyak = agendaReview(Array.from({ length: 34 }, (_, i) => review(`w${i}`)));
  cek('penilaian yang banyak diringkas menjadi satu baris', banyak.length === 1 && /^34 pekerjaan/.test(banyak[0].title));
  cek('yang sudah dinilai tidak ditagih', agendaReview([review('w', { grade_training_customer: 5 })]).length === 0);
  cek('target proyek ditagih bila dekat atau lewat', agendaProyek([{ id: '1', nama: 'A', status: 'active', target_date: '2026-12-25' }, { id: '2', nama: 'B', status: 'active', target_date: '2027-02-01' }, { id: '3', nama: 'C', status: 'done', target_date: '2026-12-01' }], HARI).length === 1);

  const campur = await kumpulkanSumber({
    jadwal: Promise.resolve({ data: [{ id: '1' }], error: null }), tiket: Promise.resolve({ data: null, error: { message: 'ditolak' } }),
    desain: Promise.reject(new Error('putus')), review: new Promise<never>(() => {}),
  }, 30);
  cek('sumber yang gagal, putus, atau menggantung tidak menahan yang lain', campur.baris.jadwal.length === 1 && campur.gagal.join() === 'tiket,desain,review', campur);

  console.log('\nKepemilikan & hak akses');
  cek('nama dengan koma dan tanda kurung tidak mengubah saringan', klausaPemilik({ id: 'u9', full_name: 'Budi, S.T. (Bank)', username: 'budi' }) === 'sales_user_id.eq."u9",sales_name.eq."Budi, S.T. (Bank)",created_by.eq."budi"', klausaPemilik({ id: 'u9', full_name: 'Budi, S.T. (Bank)', username: 'budi' }));
  cek('identitas kosong tidak menjadi saringan kosong', klausaPemilik({ id: 'u9', full_name: ' ', username: null }) === 'sales_user_id.eq."u9"');
  const muat = baca(`${D}sales/data-sales.ts`);
  cek('sumber hanya diminta bila menunya dimiliki', ['reminder-schedule', 'ticket-troubleshooting', 'request-design-project', 'form-bast', 'project-progress'].every(k => muat.includes(`hasMenu(user, '${k}') &&`)));
  cek('data tim hanya untuk akun yang punya bawahan', /if \(!await punyaBawahan\(user\.id\)\) return null;/.test(muat));
  cek('penilaian anggota tim tidak diminta', !/form_reviews/.test(muat.slice(muat.indexOf('export async function ambilTimSales'))));
  cek('data yang dihapus tidak ikut', (muat.match(/\.not\('is_deleted', 'is', true\)/g) ?? []).length === 6);
  cek('tautan Piket hanya untuk yang punya menunya', /onSeeAll=\{hasMenu\(user, 'picket-showroom'\) \?/.test(baca(`${D}widgets/Widgets.tsx`)));

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
};

jalankan();
