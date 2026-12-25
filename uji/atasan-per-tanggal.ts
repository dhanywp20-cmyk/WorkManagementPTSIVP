// Staff yang dipindah tim: proyek lama tetap milik atasan pada saat proyek berjalan.
import { findUpline, atasanPada, tanggalAcuanProyek, type OrgUser } from '@/app/(portal)/incentive-pts/_components/perhitungan';
import { kunciBrand, kunciMode, tahunProyek, statusInsentif, ringkasanPie, lolosFilter, FILTER_KOSONG } from '@/app/(portal)/incentive-pts/_components/proyek/filter-proyek';
import type { IncentiveProjectRow } from '@/app/(portal)/incentive-pts/_components/perhitungan/tipe';

let gagal = 0;
const cek = (judul: string, dapat: unknown, harap: unknown) => {
  const ok = JSON.stringify(dapat) === JSON.stringify(harap);
  if (!ok) gagal++;
  console.log(`${ok ? 'ok   ' : 'GAGAL'} ${judul}${ok ? '' : ` - dapat ${JSON.stringify(dapat)}, harap ${JSON.stringify(harap)}`}`);
};

const users: OrgUser[] = [
  { id: 'mgr', full_name: 'Manager', jabatan: 'Manager', atasan_id: null },
  { id: 'yoga', full_name: 'Yoga', jabatan: 'Supervisor', atasan_id: 'mgr' },
  { id: 'taufik', full_name: 'Taufik', jabatan: 'Supervisor', atasan_id: 'mgr' },
  {
    id: 'deni', full_name: 'Deni', jabatan: 'Staff', atasan_id: 'taufik',
    riwayat_atasan: [
      { atasan_id: 'yoga', berlaku_dari: null, berlaku_sampai: '2026-09-30' },
      { atasan_id: 'taufik', berlaku_dari: '2026-10-01', berlaku_sampai: null },
    ],
  },
  { id: 'farhan', full_name: 'Farhan', jabatan: 'Staff', atasan_id: 'yoga' },
];

cek('proyek sebelum pindah -> atasan lama', findUpline('deni', 'Supervisor', users, '2026-08-15')?.id, 'yoga');
cek('hari terakhir di tim lama', findUpline('deni', 'Supervisor', users, '2026-09-30')?.id, 'yoga');
cek('hari pertama di tim baru', findUpline('deni', 'Supervisor', users, '2026-10-01')?.id, 'taufik');
cek('tanpa tanggal -> atasan sekarang', findUpline('deni', 'Supervisor', users)?.id, 'taufik');
cek('manager tetap ketemu lewat atasan lama', findUpline('deni', 'Manager', users, '2026-08-15')?.id, 'mgr');
cek('user tanpa riwayat -> atasan_id', atasanPada(users[4], '2026-01-01'), 'yoga');
cek('acuan = BAST', tanggalAcuanProyek({ bast_date: '2026-07-05', due_date: '2026-06-01' }), '2026-07-05');
cek('acuan = jadwal bila BAST kosong', tanggalAcuanProyek({ bast_date: null, due_date: '2026-06-01T09:00:00' }), '2026-06-01');

cek('kunci brand', [kunciBrand('MVI'), kunciBrand('BOTH'), kunciBrand(null), kunciBrand('lain')], ['MVI', 'BOTH', 'kosong', 'kosong']);
cek('kunci mode', [kunciMode('remote'), kunciMode(null)], ['remote', 'kosong']);
cek('tahun project dari jadwal', tahunProyek({ due_date: '2025-12-20', bast_date: '2026-01-05' }), 2025);

const proyek = [
  { id: 'a', brand: 'IVP', mode_penyelesaian: 'onsite', due_date: '2026-03-01', bast_date: '2026-03-05', incentive_value: 0 },
  { id: 'b', brand: 'MVI', mode_penyelesaian: 'remote', due_date: '2026-04-01', bast_date: null, incentive_value: 500 },
  { id: 'c', brand: 'IVP', mode_penyelesaian: 'remote', due_date: '2025-11-01', bast_date: '2025-11-03', incentive_value: 900 },
  { id: 'd', brand: null, mode_penyelesaian: null, due_date: '2026-05-01', bast_date: null, incentive_value: 100 },
] as unknown as IncentiveProjectRow[];
const tahapan: Record<string, { status: string }[]> = { c: [{ status: 'pending' }, { status: 'paid' }], d: [{ status: 'paid' }] };
const stDari = (p: IncentiveProjectRow) => statusInsentif(p, tahapan[p.id] ?? []);
cek('status insentif', proyek.map(stDari), ['nominal', 'tahapan', 'berjalan', 'selesai']);

const tanpaFilter = ringkasanPie(proyek, FILTER_KOSONG, stDari);
const ringkas = (x: { label: string; value: number }[]) => x.map(i => `${i.label}=${i.value}`);
cek('pie brand', ringkas(tanpaFilter.brand), ['IVP=2', 'MVI=1', 'Brand belum diisi=1']);
cek('pie mode', ringkas(tanpaFilter.mode), ['Onsite=1', 'Remote=2', 'Mode belum diisi=1']);
cek('pie tahun terbaru dulu', ringkas(tanpaFilter.tahun), ['Tahun 2026=3', 'Tahun 2025=1']);

const pilihIvp = ringkasanPie(proyek, { ...FILTER_KOSONG, brand: ['IVP'] }, stDari);
cek('pie brand tidak menyaring dirinya sendiri', ringkas(pilihIvp.brand), ringkas(tanpaFilter.brand));
cek('pie lain ikut filter brand', ringkas(pilihIvp.mode), ['Onsite=1', 'Remote=1']);
cek('lolosFilter gabungan', proyek.filter(p => lolosFilter(p, { brand: ['IVP'], mode: ['remote'], tahun: [2025], status: [] }, stDari(p))).map(p => p.id), ['c']);
cek('multi-select brand MVI + IVP', proyek.filter(p => lolosFilter(p, { ...FILTER_KOSONG, brand: ['MVI', 'IVP'] }, stDari(p))).map(p => p.id), ['a', 'b', 'c']);
cek('multi-select tahun + status', proyek.filter(p => lolosFilter(p, { ...FILTER_KOSONG, tahun: [2026, 2025], status: ['nominal', 'berjalan'] }, stDari(p))).map(p => p.id), ['a', 'c']);

process.exit(gagal ? 1 : 0);
