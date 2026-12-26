import { readFileSync } from 'node:fs';
import { anggotaLingkup, hariPekan, barisRingkas, susunPekanTim } from '../lib/kpi/pekan-tim';
import { judulHari, susunButir, type BahanAngka } from '../lib/kpi/ringkasan-atas';
import type { DeretKPI } from '../lib/kpi/dasbor';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

const HARI_INI = '2026-03-11';
const TIM = [{ username: 'sari', name: 'Sari Contoh' }, { username: 'bima', name: 'Bima Contoh' }, { username: 'nita', name: 'Nita Contoh' }];
const j = (o: Partial<DeretKPI['jadwal'][number]> & { t: string }): DeretKPI['jadwal'][number] => ({ s: 'pending', id: `${o.t}-${o.h ?? '-'}`, proyek: 'Proyek Contoh', k: 'Meeting', j: '09:00', ...o });
const deret = (jadwal: DeretKPI['jadwal']): DeretKPI => ({ tiket: [], jadwal });

console.log('\nMinggu Senin sampai Minggu');
cek('Rabu 11 Maret 2026 masuk minggu 9-15 Maret', hariPekan(HARI_INI)[0] === '2026-03-09' && hariPekan(HARI_INI)[6] === '2026-03-15');
cek('hari Minggu tetap milik minggu yang dimulai Senin sebelumnya', hariPekan('2026-03-15')[0] === '2026-03-09');
cek('geser satu minggu melewati batas bulan', hariPekan('2026-02-25', 1)[0] === '2026-03-02');

console.log('\nPapan jadwal');
const batch = susunPekanTim(deret([
  j({ t: '2026-03-10', h: 'sari', b: 'x1', s: 'done' }), j({ t: '2026-03-11', h: 'sari', b: 'x1' }), j({ t: '2026-03-12', h: 'sari', b: 'x1' }),
]), TIM, HARI_INI);
cek('jadwal tiga hari dalam satu batch = satu blok dan satu jadwal', batch.total === 1 && batch.baris.length === 1 && batch.baris[0].blok.length === 1);
cek('blok merentang Selasa sampai Kamis dan belum selesai', batch.baris[0].blok[0].dari === 1 && batch.baris[0].blok[0].sampai === 3 && !batch.baris[0].blok[0].selesai);
const terputus = susunPekanTim(deret([j({ t: '2026-03-09', h: 'sari', b: 'x2' }), j({ t: '2026-03-12', h: 'sari', b: 'x2' })]), TIM, HARI_INI);
cek('batch dengan hari kosong di tengah tidak digambar menyambung', terputus.baris[0].blok.length === 2 && terputus.total === 1);
const tumpuk = susunPekanTim(deret([j({ t: HARI_INI, h: 'bima', id: 'a' }), j({ t: HARI_INI, h: 'bima', id: 'b', j: '13:00' }), j({ t: '2026-03-12', h: 'bima', id: 'c' })]), TIM, HARI_INI);
cek('dua jadwal di hari yang sama memakai dua lajur, hari berikutnya kembali ke lajur pertama', tumpuk.baris[0].lajur === 2 && tumpuk.baris[0].blok.map(b => b.lajur).join() === '0,1,0');
const campur = susunPekanTim(deret([
  j({ t: HARI_INI, id: 'p' }), j({ t: HARI_INI, h: 'luar', pic: 'Tamu Contoh', id: 'q' }), j({ t: '2026-03-13', h: 'nita', id: 'r' }), j({ t: HARI_INI, h: 'BIMA', id: 's' }),
  j({ t: HARI_INI, h: 'sari', s: 'cancelled', id: 't' }), j({ t: '2026-03-16', h: 'sari', id: 'u' }),
]), TIM, HARI_INI);
cek('urutan: belum di-assign, anggota yang bertugas hari ini, anggota lain, orang di luar tim', campur.baris.map(b => b.nama).join('|') === 'Belum di-assign|Bima Contoh|Nita Contoh|Tamu Contoh');
cek('jadwal batal dan minggu lain tidak ikut', campur.total === 4 && campur.tanpaPic === 1 && campur.tanpaJadwal.map(a => a.nama).join() === 'Sari Contoh');
cek('tanpa data tidak gagal', susunPekanTim(undefined, [], HARI_INI).total === 0);
const lajurnya = (maks: number) => barisRingkas([2, 2, 1].map((lajur, i) => ({ kunci: String(i), nama: '', jenis: 'anggota' as const, lajur, blok: [] })), maks).length;
cek('papan ringkas memotong per orang, bukan di tengah jadwal seseorang', lajurnya(5) === 3 && lajurnya(4) === 2 && lajurnya(3) === 1);
cek('papan ringkas selalu menampilkan sedikitnya satu orang', lajurnya(1) === 1 && barisRingkas([], 4).length === 0);
cek('supervisor hanya melihat anggotanya; tanpa daftar = semua', anggotaLingkup(TIM, ['sari  contoh']).length === 1 && anggotaLingkup(TIM, undefined).length === 3);

console.log('\nKalimat dan angka utama');
const telat = { total: 2, tiket: 1, jadwal: 1, aktif: 9, daftar: [{ id: '1', jenis: 'tiket' as const, proyek: 'Gedung Contoh', pic: 'Sari', hari: 12 }] };
const aman = { total: 0, tiket: 0, jadwal: 0, aktif: 9, daftar: [] };
const dasar = { memuat: false, adaJadwal: true, telat, anggota: 8, bertugas: 5 };
cek('ada jadwal hari ini', judulHari({ ...dasar, jadwal: { hariIni: true, label: 'Rabu, 11 Mar', total: 5 } }).atas === '5 jadwal hari ini,');
cek('tidak ada hari ini: menyebut jadwal berikutnya', judulHari({ ...dasar, jadwal: { hariIni: false, label: 'Senin, 16 Mar', total: 2 } }).bawah === 'berikutnya Senin, 16 Mar');
cek('keterangan menyebut yang paling lama', judulHari({ ...dasar, jadwal: null }).keterangan === '2 pekerjaan lewat tenggat. Terlama Gedung Contoh, 12 hari.');
cek('keterangan tidak diulang bila kartu Lewat tenggat tampil', judulHari({ ...dasar, jadwal: null, adaKartuTelat: true }).keterangan === '');
cek('tanpa modul jadwal tidak menyebut jadwal', !/jadwal/i.test(Object.values(judulHari({ ...dasar, adaJadwal: false, jadwal: null })).join(' ')));
cek('semua dalam tenggat', judulHari({ ...dasar, telat: aman, jadwal: null }).keterangan === 'Semua pekerjaan masih dalam tenggat.');
const kosong: BahanAngka = { tiket: null, desain: null, jadwal: null, review: null, lapor: null };
cek('menu tanpa hak akses tidak menampilkan angka', susunButir(kosong).length === 0 && susunButir({ ...kosong, tiket: { terbuka: 3, telat: 1 } }).length === 1);

console.log('\nHanya di Dashboard Analytics');
const halaman = readFileSync('app/(portal)/dashboard/_components/widgets/PermissionAwareDashboard.tsx', 'utf8');
const sorotan = readFileSync('app/(portal)/dashboard/_components/beranda/useSorotanModul.ts', 'utf8');
const tema = readFileSync('app/gaya/tema/dasbor-gedung.css', 'utf8');
const kepala = readFileSync('app/(portal)/dashboard/_components/beranda/KepalaGedung.tsx', 'utf8');
cek('kelas dasbor-gedung hanya di tab Analytics untuk akun yang berhak', /const gedung = adaAnalytics && tab === 'kpi';/.test(halaman) && /gedung \? 'dasbor-gedung' : ''/.test(halaman));
cek('setiap aturan bingkai dibatasi .dasbor-gedung', (tema.match(/\.kerangka-bingkai/g) ?? []).length === (tema.match(/\.kerangka-bingkai:has\(\.sidebar-3d\):has\(\.dasbor-gedung\)/g) ?? []).length);
cek('tidak menyentuh sidebar dan kepala aplikasi', !/\.sidebar-3d\s*[{,]|\.kepala-3d/.test(tema + readFileSync('app/gaya/beranda/gedung.css', 'utf8')));
cek('jumlah review belum dinilai hanya dihitung bila menunya boleh dibuka', /boleh\('form-bast'\) \? bagian\('Form BAST & Demo', muatReviewBelum\(\)\)/.test(sorotan));
cek('paket jual tidak memakai foto gedung', /html:not\(\.tema-studio\) \.bd-kepala::before/.test(bacaGaya()) && (tema.match(/html\.gaya-matte/g) ?? []).length === (tema.match(/:not\(\.tema-studio\)/g) ?? []).length);
const kartuTelat = readFileSync('app/(portal)/dashboard/_components/beranda/KartuTerlambat.tsx', 'utf8');
cek('sisa pekerjaan di HP dihitung dari baris yang tampil di HP', /const sisaHp = data\.total - BARIS_HP;/.test(kartuTelat) && /data-luar-hp=\{i >= BARIS_HP \|\| undefined\}/.test(kartuTelat) && /<li data-khusus-hp>.*\+\{sisaHp\} pekerjaan lainnya/.test(kartuTelat));
cek('kepala dashboard memakai satu judul', (kepala.match(/<h2/g) ?? []).length === 1);

console.log(`\n${gagal ? 'GAGAL: ' : ''}${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
