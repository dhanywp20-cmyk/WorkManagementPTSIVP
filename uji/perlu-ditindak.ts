import { readFileSync } from 'node:fs';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const B = 'app/(portal)/dashboard/_components/beranda/';
const baca = (f: string) => readFileSync(f, 'utf8');
const sorotan = baca(`${B}useSorotanModul.ts`);
const isi = baca(`${B}IsiBeranda.tsx`);
const bar = baca(`${B}BarisTindak.tsx`);
const bento = baca(`${B}RincianBento.tsx`);
const api = baca('app/api/tools-team/perbandingan/pengajuan/route.ts');
const css = bacaGaya();

cek('baris status atas memakai BarisTindak (struktur tetap di .bb-baris-judul)', /<div className="bb-baris-judul bb-naik">\s*\{ada\('ringkasan'\) \? <BarisTindak item=\{tindak\}/.test(isi));
cek('jadwal jatuh tempo 7 hari tetap tampil di baris', /jatuhTempo: kpi\?\.reminders\.dueSoon \?\? 0/.test(isi) && /Jadwal jatuh tempo 7 hari/.test(bar));
cek('ticket terbuka = bukan Solved/Cancelled, overdue dihitung', /not\('status', 'in', '\("Solved","Cancelled"\)'\)/.test(sorotan) && /eq\('status', 'Overdue'\)/.test(sorotan));
cek('anggota tim hanya ticket miliknya', /muatTiket\(tim \? user\.full_name : null\)/.test(sorotan) && /eq\('assign_name', namaHandler\)/.test(sorotan));
cek('Request Design, Tech Note review, revisi, Perbandingan, quiz, akun ada di antrean', ['desain', 'note', 'revisi-note', 'banding', 'koreksi', 'akun'].every(k => sorotan.includes(`kunci: '${k}'`)));
cek('Perbandingan hanya untuk akun yang boleh (bolehPerbandingan) & lewat API', /bolehPerbandingan\(user\) \? hitungPerbandingan\(\)/.test(sorotan) && /pengajuan\?hitung=1/.test(sorotan));
cek('API hitung: hanya verifikator, head count tanpa isi baris', /get\('hitung'\) === '1'/.test(api) && /if \(!verifikator\) return NextResponse\.json\(\{ ok: true, menunggu: null \}\)/.test(api) && /count: 'exact', head: true \}\)\.eq\('status', 'menunggu'\)/.test(api));
cek('hemat egress: semua hitungan di-cache 60 detik', /ingat\(`sorotan:\$\{kunci\}`, muat, 60_000\)/.test(sorotan));
cek('menu yang kosong dirangkum satu teks', /menu lain tanpa antrean/.test(bar) && /title=\{kosong\.map/.test(bar));
cek('klik item membuka menunya', /onClick=\{\(\) => a\.menu && openMenu\(a\.menu\)\}/.test(bar));
cek('kartu Menunggu keputusan memakai daftar yang sama', /export function daftarAntrean\(s: SorotanModul\)/.test(bento) && /daftarAntrean\(s\)/.test(isi));
cek('gaya corporate: titik kecil, angka tabular, garis tipis pemisah', /\.bb-tindak-item i \{[^}]*width: 7px/.test(css) && /\.bb-tindak-item b \{[^}]*tabular-nums/.test(css) && /border-left: 1px solid/.test(css));
cek('Daily Report Tim: tanpa scrollbar horizontal, bilah gulir hanya saat hover, nama 2 kolom', /\.bb-lapor-tim \.bb-isi-ubin \{ overflow-x: hidden;[^}]*scrollbar-color: transparent transparent; \}/.test(css) && /\.bb-lapor-tim:hover \.bb-isi-ubin \{ scrollbar-color/.test(css) && /\.bb-lapor-daftar \{ grid-template-columns: repeat\(auto-fill, minmax\(150px, 1fr\)\)/.test(css) && /grid bb-lapor-daftar/.test(baca('app/(portal)/dashboard/_components/widgets/WidgetMonitoringTim.tsx')));
cek('hitungan badge request jadwal tetap sama dengan sidebar', /hitungRequestSalesTertunda\(\)/.test(sorotan));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
