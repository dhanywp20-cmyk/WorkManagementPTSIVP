import { readFileSync } from 'node:fs';
import { hariDariSenin, hitungKinerja, inisial, labelHari, labelMinggu, laporPerHari, seringKosong, type AnggotaRingkas, type DataMinggu } from '../lib/kpi/kinerja-tim';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

const anggota: AnggotaRingkas[] = [
  { id: 'u1', username: 'andi', name: 'Andi Saputra', jadwal: ['KKP Site Kalimantan', 'PT CBRE'], tiket: [] },
  { id: 'u2', username: 'budi', name: 'Budi', jadwal: [], tiket: ['Proyek X'] },
  { id: 'u3', username: 'citra', name: 'Citra Dewi', jadwal: [], tiket: [] },
];
const hari = hariDariSenin('2026-12-07');
const minggu: DataMinggu = {
  hari,
  jadwalPer: { andi: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'], budi: ['P9', 'P10', 'P11'], citra: ['P12', 'P13', 'P14'] },
  lapor: ['u1|2026-12-07', 'u1|2026-12-09', 'u1|2026-12-10'],
  aktif: ['andi|2026-12-08', 'andi|2026-12-11', 'andi|2026-12-13', 'budi|2026-12-11'],
};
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
const dasar = { anggota, minggu, deret, mulai: '2026-11-12', akhir: '2026-12-11', hariIni: '2026-12-11', quiz };
const r = hitungKinerja({ ...dasar, mingguIni: true });
const ambil = (x: typeof r, id: string) => x.baris.find(b => b.id === id)!;
const [a, b, c] = [ambil(r, 'u1'), ambil(r, 'u2'), ambil(r, 'u3')];

console.log('\nMinggu & tanggal');
cek('Senin–Minggu dari tanggal Senin', hari.join() === '2026-12-07,2026-12-08,2026-12-09,2026-12-10,2026-12-11,2026-12-12,2026-12-13');
cek('label minggu', labelMinggu(0) === 'minggu ini' && labelMinggu(-1) === 'minggu lalu' && labelMinggu(1) === 'minggu depan' && labelMinggu(-3) === '3 minggu lalu' && labelMinggu(2) === '2 minggu lagi');
cek('label hari Indonesia', labelHari('2026-12-11') === 'Jum 11');

console.log('\nTiket ikut periode, terbuka & terlambat = keadaan sekarang');
cek('tiket per nama (tanpa beda huruf/spasi), Cancelled & di luar periode dibuang', a.tiket === 2 && a.tiketSelesai === 1);
cek('terlambat = tiket & jadwal lewat tenggat walau lebih tua dari periode (hari ini belum terlambat)', a.terlambatTiket === 2 && a.terlambatJadwal === 1 && a.terlambat === 3);
cek('tiket terbuka tidak bergantung periode, tanpa Solved & Cancelled', a.tiketTerbuka === 2 && c.tiketTerbuka === 1 && r.total.tiketTerbuka === 3);
cek('jadwal terlambat dicocokkan lewat username', b.terlambatJadwal === 2 && b.tiket === 0);
cek('tiket tanpa penanggung jawab / di luar tim tidak masuk', r.total.tiket === 3);

console.log('\nJadwal & Daily Report ikut minggu terpilih');
cek('jumlah jadwal minggu per username', a.jadwalMinggu === 8 && b.jadwalMinggu === 3 && r.total.jadwalMinggu === 14);
cek('status harian: manual, otomatis, kosong, libur, belum berjalan', a.lapor.map(h => h.status).join() === 'manual,otomatis,manual,manual,otomatis,nanti,nanti');
cek('hari kerja kosong tetap kosong', c.lapor[0].status === 'kosong');
const lalu = hitungKinerja({ ...dasar, mingguIni: false, hariIni: '2026-12-20' });
cek('akhir pekan kosong = libur, akhir pekan ada aktivitas = otomatis', ambil(lalu, 'u3').lapor[5].status === 'libur' && ambil(lalu, 'u1').lapor[6].status === 'otomatis');
cek('terisi & hari wajib per orang', ambil(lalu, 'u1').terisi === 6 && ambil(lalu, 'u1').hariWajib === 6 && ambil(lalu, 'u3').hariWajib === 5);
cek('total isi hari ini (minggu ini)', r.total.laporHariIni === 2);
const depan = hitungKinerja({ ...dasar, mingguIni: false, hariIni: '2026-12-01' });
cek('minggu depan: semua belum berjalan, tanpa hari wajib', depan.baris.every(x => x.lapor.every(h => h.status === 'nanti')) && depan.total.hariWajib === 0);

console.log('\nHari libur & kelengkapan per hari');
const denganLibur = { ...minggu, libur: ['2026-12-08'] };
const li = hitungKinerja({ ...dasar, minggu: denganLibur, mingguIni: true });
cek('hari libur nasional tidak dihitung kosong', ambil(li, 'u3').lapor[1].status === 'libur' && ambil(li, 'u3').hariWajib === 4 && c.hariWajib === 5);
cek('hari libur tetapi ada pekerjaan tetap tercatat', ambil(li, 'u1').lapor[1].status === 'otomatis');
const per = laporPerHari(li.baris, denganLibur, '2026-12-10');
cek('Senin–Jumat: berjalan, libur, dan belum berjalan dibedakan', per.map(h => h.keadaan).join() === 'berjalan,libur,berjalan,berjalan,nanti');
cek('jumlah manual / otomatis / kosong per hari', per[0].manual === 1 && per[0].kosong === 2 && per[1].kosong === 0 && per[4].kosong === 0);
const sering = seringKosong(li.baris, 2);
cek('paling sering kosong: terbanyak lebih dulu, dibatasi, tanpa hari libur', sering.length === 2 && sering[0].id === 'u3' && sering[0].hari === 4 && sering.every(x => x.hari > 0));

console.log('\nUrutan & kolom terakhir');
cek('urut jadwal minggu terbanyak, lalu tiket', r.baris.map(x => x.id).join() === 'u1,u3,u2');
cek('minggu ini: tugas hari ini (jadwal + sisa / tiket / Kosong)', a.tugas.teks === 'KKP Site Kalimantan +1' && b.tugas.teks === '1 tiket' && c.tugas.jenis === 'kosong');
cek('minggu lain: proyek minggu itu', ambil(lalu, 'u1').tugas.teks === 'P1 +7' && ambil(lalu, 'u2').tugas.teks === 'P9 +2');
const tanpa = hitungKinerja({ ...dasar, mingguIni: false, minggu: { ...minggu, jadwalPer: {} } });
cek('minggu lain tanpa jadwal: "Tanpa jadwal"', ambil(tanpa, 'u1').tugas.teks === 'Tanpa jadwal' && tanpa.total.bertugas === 0);
cek('skor quiz per orang & rata-rata tim', a.quiz?.rata === 92 && b.quiz === null && r.total.quizRata === 81);
cek('inisial dua huruf', inisial('Andi Saputra') === 'AS' && inisial('Budi') === 'BU' && inisial(' ') === '?');

console.log('\nJadwal multi-hari (1 batch) = 1 jadwal');
const anggotaB: AnggotaRingkas[] = [{ id: 'u9', username: 'dodi', name: 'Dodi', jadwal: [], tiket: [] }];
const berjalan = hitungKinerja({ ...dasar, anggota: anggotaB, mingguIni: true, deret: { tiket: [], jadwal: ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'].map(t => ({ t, s: 'pending', h: 'dodi', b: 'B1' })) } });
cek('5 hari masih berjalan (hari terakhir belum lewat) = tidak terlambat', ambil(berjalan, 'u9').terlambatJadwal === 0);
const lewat = hitungKinerja({ ...dasar, anggota: anggotaB, mingguIni: true, deret: { tiket: [], jadwal: ['2026-12-07', '2026-12-08', '2026-12-09'].map(t => ({ t, s: 'pending', h: 'dodi', b: 'B2' })) } });
cek('3 hari sudah lewat & belum selesai = 1 terlambat (bukan 3)', ambil(lewat, 'u9').terlambatJadwal === 1);
const mingguTim = readFileSync('app/(portal)/dashboard/_components/widgets/minggu-tim.ts', 'utf8');
const daftarTim = readFileSync('app/(portal)/dashboard/_components/widgets/daftar-tim.ts', 'utf8');
cek('jadwal minggu & nama proyek 1 kali per batch', /batchTercatat/.test(mingguTim) && /batchTerhitung/.test(daftarTim) && /project_name, batch_id'\)/.test(daftarTim));

console.log('\nSupervisor PTS hanya melihat anggotanya');
const sup = hitungKinerja({ ...dasar, mingguIni: true, quiz: undefined, saring: ['citra dewi'] });
cek('hanya anggota dalam daftar', sup.baris.length === 1 && sup.baris[0].id === 'u3' && sup.total.quizRata === null);

console.log('\nTerpasang di dashboard');
const beranda = readFileSync('app/(portal)/dashboard/_components/beranda/IsiBeranda.tsx', 'utf8');
const kartu = readFileSync('app/(portal)/dashboard/_components/beranda/KartuKinerjaTim.tsx', 'utf8');
const pilih = readFileSync('app/(portal)/dashboard/_components/beranda/PilihMinggu.tsx', 'utf8');
const css = bacaGaya();
cek('baris baru sebelum Tren tiket & Tiket terlama', beranda.indexOf("kunci: 'kinerja-tim'") > 0 && beranda.indexOf("kunci: 'kinerja-tim'") < beranda.indexOf("kunci: 'tren-tiket'"));
cek('hanya untuk yang berhak melihat Daily Report tim', /adaKinerja = !!rincianAtas && ada\('kinerja-tim'\)/.test(beranda));
cek('tombol minggu sebelumnya / berikutnya / kembali ke minggu ini', /<PilihMinggu /.test(kartu) && /Minggu sebelumnya/.test(pilih) && /Minggu berikutnya/.test(pilih) && /Kembali ke minggu ini/.test(pilih));
cek('kolom quiz disembunyikan bila tidak ada data', /adaQuiz && <th/.test(kartu));
cek('tabel memakai th scope & caption', /scope="col"/.test(kartu) && /scope="row"/.test(kartu) && /<caption/.test(kartu));
cek('Beranda dirapatkan (muat satu layar di zoom 90%)', /\.bb-beranda :is\(\.bb-kiri, \.bb-baris\) \.rounded-2xl\.p-5 \{ padding: 13px 16px; \}/.test(css) && /\.bb-kinerja :is\(tbody, tfoot\) :is\(th, td\) \{ padding: 4px 10px;/.test(css));
cek('Daily Report Tim tidak memanjangkan baris (tinggi ikut tabel)', /\.bb-baris:has\(\.bb-kinerja\) \.bb-lapor-tim \{ contain: size; \}/.test(css));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
