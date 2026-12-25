import { readFileSync } from 'node:fs';
import { KONEKSI_AWAL, type DataKoneksi, susunKoneksi } from '../app/(portal)/tools-team/_components/led/koneksi/data';
import { svgKoneksi } from '../app/(portal)/tools-team/_components/led/koneksi/svg';
import { ketLabelSel } from '../app/(portal)/tools-team/_components/led/koneksi/svg-modul';
import { seksiCetakKoneksi, sidikKoneksi } from '../app/(portal)/tools-team/_components/led/koneksi/teks';
import { seksiPanggung } from '../app/(portal)/tools-team/_components/led/panggung/seksi-panggung';
import { htmlLembar, type Lembar } from '../lib/dokumen/lembar-cetak';
import { svgLembar } from '../lib/dokumen/lembar-svg';
import { sisiTajamSvg } from '../lib/dokumen/pdf-gambar';
import { bersihkanSvgKoneksi, MAKS_SVG_KONEKSI, ringkasSvgLama, svgKoneksiLama } from '../lib/tools/desain-ruang';
import { formatLamaScreen } from '../app/(portal)/form-require-project/_components/alat/screen-connection-request';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const baca = (p: string) => readFileSync(p, 'utf8');
const n2 = (v: number) => Math.round(v * 10) / 10;
const T = 'app/(portal)/tools-team/';
const L = `${T}_components/led/`;

const modul = (kolom: number, baris: number): DataKoneksi => ({
  kolom, baris, wUnit: 320, hUnit: 160, pxX: 128, pxY: 64, satuan: 'modul', pxPerPort: 650_000, portIdeal: 1, ppkHw: 4, namaHw: 'VX400 Pro', refresh: 60, bit: 8,
});
const h = { lebarM: 4.16, tinggiM: 2.24, resX: 1664, resY: 896, totalPx: 1_490_944, rasio: '13:7', rasioTerdekat: '16:9', luasM2: 9.32, diagonalInci: 186, jarakIdealM: 7.5, jarakMinM: 2.5, jumlahCab: 182 };
const lembar: Lembar = {
  judul: 'Screen Connection LED', subjudul: 'Ruang Rapat — PT Contoh', kepala: [['Tanggal', '2026-11-30'], ['Dibuat oleh', 'Engineer']],
  seksi: [
    { judul: 'Layar', jenis: 'info', kiri: [{ label: 'Project', nilai: 'Ruang Rapat — PT Contoh' }, { label: 'Resolusi', nilai: '1664 × 896 px', sorot: true }],
      kanan: [{ label: 'Receiving card', nilai: '35 (7 × 5)', sorot: true }, { label: 'Port LAN', nilai: '3 port · 1 controller × 4 port' }] },
    seksiPanggung({ layar: [{ nama: 'Screen 1', lebar: 4.16, tinggi: 2.24, kolom: 13, baris: 14 }], ruang: { lebar: 6, tinggi: 3.24, elevasi: 0.9 } as never,
      h, kolom: 13, baris: 14, namaUnit: 'modul', ukuranUnit: '320×160 mm', multi: false }),
    ...seksiCetakKoneksi(modul(13, 14), KONEKSI_AWAL),
  ],
  catatan: 'Diagram dari AV Solution Tools. Samakan dengan konfigurasi NovaLCT sebelum instalasi.',
  tandaTangan: [{ label: 'Dibuat oleh', nama: 'Engineer' }, { label: 'Diperiksa', nama: 'DWP' }],
};
const dok = svgLembar(lembar);

console.log('\n1. Dokumen Screen Connection yang disimpan = model export AV Design');
{
  cek('SVG murni 940 px, lolos filter server (tanpa foreignObject / script)', dok.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="940"') && bersihkanSvgKoneksi(dok) === dok && !/foreignObject|<script/i.test(dok));
  const judul = [...htmlLembar(lembar).matchAll(/class="section-title">([^<]+)</g)].map(m => m[1].toUpperCase());
  const hilang = judul.filter(j => !dok.includes(`>${j}<`));
  cek(`seksi sama dengan export HTML (${judul.length}: Layar, Visual layar, Screen connection, Sending box, Pembagian port ringkas)`, judul.length === 5 && hilang.length === 0, hilang.join(' | '));
  cek('tabel port ringkas + baris Total, bukan daftar port panjang 3 kolom', dok.includes('>Total<') && dok.includes('port 1–2 (2 port)') && !dok.includes('S kolom') && !dok.includes('PEMBAGIAN PORT LAN<'));
  cek('Detail 1 Receiving Card, catatan & tanda tangan ikut', ['DETAIL 1 RECEIVING CARD', 'NovaLCT', '>DIBUAT OLEH<', '>DIPERIKSA<', '>DWP<', '>Engineer<'].every(x => dok.includes(x)));
  cek('visual layar & statistik ikut (gambar dinding + Resolusi / Rasio / Jarak pandang)', dok.includes('url(#pg-dinding)') && ['>RESOLUSI<', '>16:9<', '>JARAK PANDANG<', '>13 × 14<'].every(x => dok.includes(x)));
  cek('gambar ditempel sebagai SVG bersarang berukuran tetap (visual, diagram, panel)', (dok.match(/<svg /g) ?? []).length === 4 && !/<svg [^>]*width="100%"/.test(dok.slice(10)));
  cek(`ukuran ${Math.round(dok.length / 1000)} KB di bawah batas simpan`, dok.length < MAKS_SVG_KONEKSI);
  const H = Number(/height="(\d+)"/.exec(dok)?.[1]);
  cek(`PDF zip dirender tajam (sisi ${sisiTajamSvg(dok)} px untuk tinggi ${H} px)`, sisiTajamSvg(dok) >= H * 2);
  const html = htmlLembar(lembar);
  cek('export HTML AV Design tetap menampilkan gambar, keterangan & statistik', html.includes('url(#pg-dinding)') && html.includes('Port LAN berwarna = terpakai') && html.includes('grid-template-columns:repeat(4,1fr)'));
}

console.log('\n2. Sel receiving card tidak penuh teks');
{
  const penuh = svgKoneksi(modul(12, 9), susunKoneksi(modul(12, 9), KONEKSI_AWAL));
  cek('RC penuh: tanpa "2×3 = 6 modul" / "512×384"-style di sel (sudah di Detail 1 Receiving Card)', !penuh.includes('2×3 = 6 modul') && !penuh.includes('2×3 · 256×192') && !penuh.includes('256×192 px</text>') && penuh.includes('DETAIL 1 RECEIVING CARD'));
  const t = susunKoneksi(modul(13, 14), KONEKSI_AWAL), tepi = svgKoneksi(modul(13, 14), t);
  cek('RC tepi yang tidak penuh tetap diberi ukuran (berbeda dari Detail 1 RC)', tepi.includes('128×192') && !tepi.includes('2×3 = 6 modul'));
  cek('keterangan label menyesuaikan', !ketLabelSel([susunKoneksi(modul(12, 9), KONEKSI_AWAL)]).includes('angka kecil') && ketLabelSel([t]).includes('tepi yang tidak penuh')
    && ketLabelSel([{ custom: true, lebar: [256], tinggi: [256] }]).includes('ukuran receiving card (px)'));
  const dH: DataKoneksi = { ...modul(12, 6), wUnit: 500, hUnit: 500, pxX: 192, pxY: 192, satuan: 'cabinet', pxPerPort: 230_000, ppkHw: 60, namaHw: 'H5 (H_20xRJ45)' };
  for (const cadangan of ['tidak', 'loop'] as const) {
    const s = svgKoneksi(dH, susunKoneksi(dH, { ...KONEKSI_AWAL, beban: 100, cadangan }));
    const xT = Number(/rotate\(-90 ([\d.]+)/.exec(s)?.[1]);
    const ox = Number(/<rect x="([\d.]+)" y="[\d.]+" width="[\d.]+" height="[\d.]+" fill="none" stroke="#0f172a" stroke-width="2.4"/.exec(s)?.[1]);
    const kiri = [...s.matchAll(/<rect x="([\d.-]+)" y="[\d.-]+" width="[\d.]+" height="15" rx="4"/g)].map(m => Number(m[1])).filter(x => x < ox);
    cek(`teks ukuran tegak (kiri) tidak tertimpa label port P1:1–P1:6${cadangan === 'loop' ? ' + kabel cadangan' : ''}`,
      kiri.length === 6 && s.includes('>P1:1<') && xT + 4 < Math.min(...kiri) && xT >= 10, `teks ${xT}, label ${Math.min(...kiri)}`);
  }
}

console.log('\n3. Jalur simpan & unduh memakai dokumen yang sama');
{
  cek('hitungan LED tersimpan membawa dokumen export (bukan poster lama)', !baca(`${L}useKeadaanLED.ts`).includes('svgPoster') && baca(`${L}useKeadaanLED.ts`).includes('svg: () => svgKoneksiRef.current()')
    && baca(`${T}_components/KalkulatorLED.tsx`).includes('K.aturSvgKoneksi(E.svgKoneksi)') && baca(`${L}useEksporLED.ts`).includes('const svgKoneksi = () => svgLembar(lembarKoneksi());'));
  const ruang = baca(`${L}koneksi/useRuangKoneksi.ts`);
  cek('tombol PNG / SVG di Screen Connection = dokumen yang sama', ruang.includes('unduhSvgPNG(dokumen(), ') && ruang.includes('new Blob([dokumen()], ') && baca(`${L}panel/TampilanKoneksi.tsx`).includes('dokumen={svgKoneksi}'));
  cek('poster lama dihapus', !baca(`${L}koneksi/svg.ts`).includes('svgPoster'));
}

console.log('\n4. Nama menu LED Configurator');
{
  cek('menu AV Solution Tools', baca(`${T}page.tsx`).includes("{ k: 'led', judul: 'LED Configurator',"));
  const berkas = [`${T}page.tsx`, `${L}panel/BarSub.tsx`, `${L}panel/KartuBom.tsx`, `${L}useEksporLED.ts`, 'app/(portal)/form-require-project/_components/alat/ScreenConnectionTools.tsx',
    'app/(portal)/form-require-project/_components/detail/PanelLampiranDetail.tsx', 'app/api/form-require-project/[id]/screen-connection/route.ts',
    'app/analytics-dashboard/_components/PanelPemakaian.tsx', `${T}_components/desain3d/inti/tipe.ts`, `${T}_components/desain3d/inti/perangkat/katalog.ts`, `${T}_components/desain3d/panel/benda/AturLED.tsx`, 'lib/tampilan/panduan.ts'];
  const sisa = berkas.filter(b => /LED Videotron/.test(baca(b)));
  cek('tidak ada lagi label "LED Videotron" di menu, dokumen, Request Design, analitik & Desain 3D', sisa.length === 0, sisa.join(', '));
  const menu = [`${T}page.tsx`, `${L}panel/BarSub.tsx`, `${L}panel/KartuBom.tsx`, 'app/(portal)/form-require-project/_components/alat/ScreenConnectionTools.tsx',
    'app/(portal)/form-require-project/_components/detail/PanelLampiranDetail.tsx', 'app/api/form-require-project/[id]/screen-connection/route.ts',
    'app/analytics-dashboard/_components/PanelPemakaian.tsx', `${T}_components/desain3d/panel/benda/AturLED.tsx`, 'lib/tampilan/panduan.ts'].filter(b => /LED Display/.test(baca(b)));
  cek('semua rujukan ke menu memakai nama "LED Configurator"', menu.length === 0 && baca(`${L}useEksporLED.ts`).includes("judul: 'LED Configurator',"), menu.join(', '));
}

console.log('\n5. Request Design memberi petunjuk bila gambar tersimpan masih format lama');
{
  const lama = '<svg xmlns="http://www.w3.org/2000/svg"><text x="20" y="30">PEMBAGIAN PORT LAN</text><text>S kolom</text></svg>';
  cek('poster lama dikenali, dokumen baru tidak', formatLamaScreen(lama) && !formatLamaScreen(dok));
  const ui = baca('app/(portal)/form-require-project/_components/alat/ScreenConnectionTools.tsx');
  cek('petunjuk manual hanya bila tidak bisa diubah otomatis: Buka di AV Solution Tools → Simpan → Perbarui, plus alasan kunci', ui.includes('{formatLamaScreen(svg) && !t.bisa_format && (') && ui.includes('tekan Simpan, lalu tekan Perbarui')
    && ui.includes('Ruangan sudah Completed, jadi Perbarui terkunci.') && ui.includes('`Perbarui belum bisa: ${kunci}`') && ui.includes('kunci={kunci}'));
  cek('alasan kunci tidak tampil dua kali untuk ruangan Completed', ui.includes('{kunci && !kunciBawah && ') && ui.includes('{kunciBawah && tautan.length > 0 && ('));
}

console.log('\n6. Gambar format lama diubah otomatis ke format Export AV Design');
{
  const t = susunKoneksi(modul(13, 14), KONEKSI_AWAL);
  const sidik = sidikKoneksi([{ nama: 'Screen 1', d: modul(13, 14), s: KONEKSI_AWAL }], true);
  cek(`sidik = ringkasan poster lama ("${sidik.slice(0, 60)}…")`, sidik === `${t.hasil.sel.length} receiving card (${t.K} × ${t.B}) · ${t.resX} × ${t.resY} px · ${t.portTerpakai} port LAN · ${t.controller} controller × ${t.ppkPenuh} port · mulai kiri atas, mendatar pola S, baris utuh`);
  const poster = `<svg xmlns="http://www.w3.org/2000/svg"><text x="20" y="80" font-size="12" font-weight="600" fill="#334155">3 screen · 1 video processor H2 (H_20xRJ45) &amp; &lt;x&gt;</text><text>PEMBAGIAN PORT LAN</text></svg>`;
  cek('ringkasan poster lama terbaca (entitas XML dikembalikan), dokumen baru tidak punya', ringkasSvgLama(poster) === '3 screen · 1 video processor H2 (H_20xRJ45) & <x>' && ringkasSvgLama(dok) === '' && svgKoneksiLama(poster) && !svgKoneksiLama(dok));
  const rute = baca('app/api/form-require-project/[id]/screen-connection/route.ts');
  cek('daftar tautan menandai format_lama & bisa_format (tim PTS, versi hitungan sama)', rute.includes(".like('svg', POLA_LAMA)") && rute.includes('format_lama: formatLama, bisa_format: formatLama && !!t.led_id && timPTS(user.role)')
    && rute.includes('sumber.updated_at === t.sumber_diubah_at'));
  cek('PATCH format_baru: versi harus sama, gambar baru wajib bukan format lama, hanya menimpa gambar lama', rute.includes("if (fb) return ubahFormat(db, request, user, t, sumber, fb);")
    && rute.includes('sumber.updated_at !== t.sumber_diubah_at || fb.sumber_updated_at !== sumber.updated_at') && rute.includes('if (!svg || svgKoneksiLama(svg))')
    && rute.includes(".eq('sumber_diubah_at', sumber.updated_at).like('svg', POLA_LAMA)") && rute.includes('formatSaja && timPTS(role)'));
  const ubah = rute.slice(rute.indexOf('async function ubahFormat'), rute.indexOf('export async function DELETE'));
  cek('ubah format tidak mengirim pesan chat, hanya audit', !ubah.includes('project_messages') && ubah.includes("from('audit_trail')"));
  const klien = baca('app/(portal)/form-require-project/_components/alat/PerbaruiFormatScreen.tsx'), buat = baca(`${L}BuatUlangKoneksi.tsx`);
  const ui = baca('app/(portal)/form-require-project/_components/alat/ScreenConnectionTools.tsx');
  cek('Request Design menghitung ulang dari hitungan sumber & hanya menyimpan bila sidik sama', klien.includes("import('../../../tools-team/_components/led/BuatUlangKoneksi')") && klien.includes('ringkasSvgLama(lama')
    && klien.includes('format_baru: { svg, sumber_updated_at: sumber.diubah }') && buat.includes('sidikKoneksi(K.layarKoneksi, K.pisahKartu) !== sidik') && buat.includes('onHasil(E.svgKoneksi())'));
  cek('ScreenConnectionTools menjalankan ubah otomatis untuk tautan bisa_format', ui.includes('{t.bisa_format && <PerbaruiFormatScreen requestId={requestId} t={t} onSelesai={muatUlang} />}'));
}

console.log('\n7. Keterangan gambar tidak menempel ke gambar');
{
  const kecil = svgLembar({ judul: 'Uji', subjudul: '', kepala: [], seksi: [{ judul: 'Gambar', jenis: 'gambar',
    svg: ['<svg xmlns="http://www.w3.org/2000/svg" width="300" height="80" viewBox="0 0 300 80"><rect width="300" height="80" fill="#1e293b"/></svg>'], ket: ['Keterangan di bawah gambar'] }] });
  const g = /<svg x="[\d.]+" y="([\d.]+)" width="[\d.]+" height="([\d.]+)"/.exec(kecil.slice(10));
  const ket = Number(/<text x="[\d.]+" y="([\d.]+)"[^>]*>Keterangan di bawah gambar/.exec(kecil)?.[1]);
  const jarak = ket - 8 - (Number(g?.[1]) + Number(g?.[2]));
  cek(`keterangan di bawah gambar diberi jarak (${n2(jarak)} px), tidak menempel ke catatan kecil di dasar gambar panel`, jarak >= 12 && jarak <= 24);
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
