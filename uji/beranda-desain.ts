import { hitungDesain, type BarisDesain } from '../app/(portal)/dashboard/_components/beranda/desain';

let gagal = 0;
const cek = (nama: string, ok: boolean) => { console.log(`  ${ok ? 'ok  ' : 'GAGAL'} ${nama}`); if (!ok) gagal++; };

const r = (id: string, status: string, dibuat: string, tenggat: string | null): BarisDesain => ({ id, nama: id, status, dibuat, tenggat, pic: '' });
const baris = [
  r('a', 'completed', '2026-12-01', '2026-12-03'), r('b', 'in_progress', '2026-12-10', '2026-12-20'),
  r('c', 'rejected', '2026-12-11', null), r('d', 'pending', '2026-12-12', null),
  r('e', 'approved', '2026-06-01', '2026-06-05'), r('f', 'completed', '2026-06-02', '2026-06-05'),
];
const kini = new Date('2026-12-18T10:00:00');

const h = hitungDesain(baris, '2026-11-19', '2026-12-18', kini);
cek('request di luar periode & ditolak tidak dihitung', h.total === 3 && h.selesai === 1);
cek('request lama yang belum selesai tetap tampil, tenggat terdekat dulu, tanpa tenggat terakhir', h.berjalan.map(x => x.id).join() === 'e,b,d');
cek('semua data (mulai kosong) mencakup semua', hitungDesain(baris, '', '2026-12-18', kini).total === 5);
const kosong = hitungDesain(null, '2026-11-19', '2026-12-18', kini);
cek('tanpa data: persen 0, bukan NaN', kosong.persen === 0 && kosong.berjalan.length === 0);

console.log(gagal ? `GAGAL: ${gagal}` : 'LULUS');
process.exit(gagal ? 1 : 0);
