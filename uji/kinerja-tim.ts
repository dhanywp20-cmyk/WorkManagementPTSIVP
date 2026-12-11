import { readFileSync } from 'node:fs';
import { hitungKinerja, inisial, labelHari, type AnggotaRingkas } from '../lib/kinerja-tim';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

const hari = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
const kosong7 = Array(7).fill('kosong') as AnggotaRingkas['riwayat'];
const anggota: AnggotaRingkas[] = [
  { id: 'u1', username: 'andi', name: 'Andi Saputra', jadwal: ['KKP Site Kalimantan', 'PT CBRE'], tiket: [], jadwalMinggu: 8, riwayat: ['kosong', 'kosong', 'manual', 'otomatis', 'manual', 'manual', 'otomatis'] },
  { id: 'u2', username: 'budi', name: 'Budi', jadwal: [], tiket: ['Proyek X'], jadwalMinggu: 3, riwayat: kosong7 },
  { id: 'u3', username: 'citra', name: 'Citra Dewi', jadwal: [], tiket: [], jadwalMinggu: 3, riwayat: kosong7 },
];
const deret = {
  tiket: [
    { t: '2026-12-01', s: 'Solved', h: 'Andi Saputra' }, { t: '2026-12-02', s: 'Overdue', h: 'andi saputra ' },
    { t: '2026-12-03', s: 'Cancelled', h: 'Andi Saputra' }, { t: '2026-10-01', s: 'Overdue', h: 'Andi Saputra' },
    { t: '2026-12-04', s: 'Pending', h: 'Citra Dewi' }, { t: '2026-12-04', s: 'Pending', h: 'Orang Lain' }, { t: '2026-12-04', s: 'Pending' },
  ],
  jadwal: [
    { t: '2026-12-09', s: 'pending', h: 'andi' }, { t: '2026-12-10', s: 'done', h: 'andi' }, { t: '2026-12-11', s: 'pending', h: 'andi' },
    { t: '2026-12-08', s: 'cancelled', h: 'andi' }, { t: '2026-12-08', s: 'pending', h: 'budi' }, { t: '2026-11-01', s: 'pending', h: 'budi' },
  ],
};
const quiz = { u1: { rata: 92, n: 3 }, u3: { rata: 70, n: 1 } };
const r = hitungKinerja({ anggota, hari, deret, mulai: '2026-11-12', akhir: '2026-12-11', hariIni: '2026-12-11', quiz });
const [a, b, c] = [r.baris.find(x => x.id === 'u1')!, r.baris.find(x => x.id === 'u2')!, r.baris.find(x => x.id === 'u3')!];

console.log('\nTiket & terlambat');
cek('tiket dihitung per nama (tanpa beda huruf/spasi), Cancelled & di luar periode dibuang', a.tiket === 2 && a.tiketSelesai === 1);
cek('terlambat = tiket Overdue + jadwal lewat tanggal belum selesai (hari ini belum terlambat)', a.terlambatTiket === 1 && a.terlambatJadwal === 1 && a.terlambat === 2);
cek('jadwal dicocokkan lewat username', b.terlambatJadwal === 1 && b.tiket === 0);
cek('tiket tanpa penanggung jawab / orang di luar tim tidak masuk', r.total.tiket === 3);

console.log('\nDaily report 7 hari');
cek('akhir pekan yang kosong ditandai libur, bukan bolong', a.lapor[0].status === 'libur' && a.lapor[1].status === 'libur');
cek('hari kerja kosong tetap kosong', c.lapor[2].status === 'kosong');
cek('jumlah terisi = manual + otomatis', a.terisi === 5 && c.terisi === 0);
cek('label hari Indonesia', labelHari('2026-12-11') === 'Jum 11' && a.lapor[6].label === 'Jum 11');
cek('total isi hari ini', r.total.laporHariIni === 1);

console.log('\nUrutan, hari ini & quiz');
cek('urut jadwal minggu ini terbanyak, lalu tiket', r.baris.map(x => x.id).join() === 'u1,u3,u2');
cek('hari ini: jadwal pertama + sisa, tiket, atau Kosong', a.hariIni.teks === 'KKP Site Kalimantan +1' && b.hariIni.teks === '1 tiket' && c.hariIni.jenis === 'kosong');
cek('jumlah bertugas hari ini', r.total.bertugas === 2);
cek('skor quiz per orang & rata-rata tim', a.quiz?.rata === 92 && b.quiz === null && r.total.quizRata === 81);
cek('inisial dua huruf', inisial('Andi Saputra') === 'AS' && inisial('Budi') === 'BU' && inisial(' ') === '?');

console.log('\nSupervisor PTS hanya melihat anggotanya');
const sup = hitungKinerja({ anggota, hari, deret, mulai: '2026-11-12', akhir: '2026-12-11', hariIni: '2026-12-11', saring: ['citra dewi'] });
cek('hanya anggota dalam daftar', sup.baris.length === 1 && sup.baris[0].id === 'u3' && sup.total.anggota === 1);
cek('tanpa data quiz: rata-rata kosong', sup.total.quizRata === null);

console.log('\nTerpasang di dashboard');
const beranda = readFileSync('app/(portal)/dashboard/_components/beranda/IsiBeranda.tsx', 'utf8');
const kartu = readFileSync('app/(portal)/dashboard/_components/beranda/KartuKinerjaTim.tsx', 'utf8');
cek('baris baru sebelum Tren tiket & Tiket terlama', beranda.indexOf("kunci: 'kinerja-tim'") > 0 && beranda.indexOf("kunci: 'kinerja-tim'") < beranda.indexOf("kunci: 'tren-tiket'"));
cek('hanya untuk yang berhak melihat Daily Report tim', /adaKinerja = !!rincianAtas && ada\('kinerja-tim'\)/.test(beranda));
cek('kolom quiz disembunyikan bila tidak ada data', /adaQuiz && <th/.test(kartu));
cek('tabel memakai th scope (terbaca pembaca layar)', /scope="col"/.test(kartu) && /scope="row"/.test(kartu) && /<caption/.test(kartu));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
