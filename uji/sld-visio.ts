import ExcelJS from 'exceljs';
import { bersihkanDok, dokBaru, kabelBaru, perangkatBaru, teksBaru } from '../lib/sld/dok';
import { pakaiSheet2, pakaiSheet3 } from '../lib/sld/ekspor/inti';
import { bukuExcel, type MasukanExcel } from '../lib/sld/ekspor/excel';
import { geometri } from '../lib/sld/gambar/geometri';
import { svgKabel } from '../lib/sld/gambar/lembar-1';
import { aturKunci, kelompokkan, perluasGrup, pisahkan, terkunci } from '../lib/sld/kelompok';
import { posisiAwal, salinObjek, tempelKlip } from '../lib/sld/pilih';
import { areaPerangkat, geserUlang, hubungkanBanyak, sudahTersambung, tambahTerhubung } from '../lib/sld/sambung-cepat';
import { areaDok } from '../lib/sld/tipe';
import { bersihkanGayaUjung, keduaUjung, panahVisio, ujungAkhir, ujungAwal } from '../lib/sld/gambar/ujung-garis';
import { buatVsdx } from '../lib/sld/ekspor/vsdx';
import { bacaZip } from '../lib/sld/ekspor/zip';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

const pa = { ...perangkatBaru('tv-tcl', 60, 60), id: 'pa' }, pb = { ...perangkatBaru('presentasi', 140, 62), id: 'pb' }, pc = { ...perangkatBaru('kamera', 100, 64), id: 'pc' };
const d = { ...dokBaru(), perangkat: [pa, pb, pc], kabel: [], teks: [{ ...teksBaru(60, 140, 'catatan'), id: 'tt' }], zona: [] };

console.log('\n1. Sambungkan terpilih (Connect Shapes)');
const r = hubungkanBanyak(d, ['pb', 'pa', 'pc'], 'rantai', { media: 'HDMI' });
cek('rantai: n-1 kabel', r.kabel.length === 2);
cek('rantai mengikuti posisi kiri→kanan, bukan urutan klik', sudahTersambung(r.dok, 'pa', 'pc') && sudahTersambung(r.dok, 'pc', 'pb') && !sudahTersambung(r.dok, 'pa', 'pb'));
cek('preset kabel dipakai', r.dok.kabel.every(c => c.media === 'HDMI'));
const b = hubungkanBanyak(d, ['pc', 'pa', 'pb'], 'bintang');
cek('bintang: dari yang pertama dipilih ke semua', b.kabel.length === 2 && b.dok.kabel.every(c => c.dari.p === 'pc'));
const sudah = { ...d, kabel: [{ ...kabelBaru('pa', 'pc'), id: 'k0' }] };
const r2 = hubungkanBanyak(sudah, ['pa', 'pb', 'pc'], 'rantai');
cek('pasangan yang sudah tersambung dilewati', r2.kabel.length === 1 && r2.dilewati === 1 && r2.dok.kabel.length === 2);
cek('teks / < 2 perangkat: tidak ada kabel', hubungkanBanyak(d, ['pa', 'tt'], 'rantai').kabel.length === 0);

console.log('\n2. Tambah cepat + sambung (AutoConnect)');
const A = areaPerangkat(pa, d);
const kn = tambahTerhubung(d, 'pa', 'kanan', { media: 'Cat6' })!;
const q = kn.dok.perangkat.find(p => p.id === kn.id)!;
cek('salinan dibuat & tersambung dari asal', kn.dok.perangkat.length === 4 && kn.dok.kabel.length === 1 && kn.dok.kabel[0].dari.p === 'pa' && kn.dok.kabel[0].ke.p === kn.id);
cek('kanan: tidak menimpa perangkat + labelnya', q.x >= A.x + A.w && q.y === pa.y && q.nama === pa.nama);
const bw = tambahTerhubung(d, 'pa', 'bawah')!, qb = bw.dok.perangkat.find(p => p.id === bw.id)!;
cek('bawah: melewati label nama di bawah gambar', qb.y >= A.y + A.h && qb.x === pa.x);
const tepi = { ...d, perangkat: [{ ...pa, x: areaDok(d).x + 1 }] };
const kr = tambahTerhubung(tepi, 'pa', 'kiri')!, qk = kr.dok.perangkat.find(p => p.id === kr.id)!;
cek('tetap di dalam area gambar', qk.x >= areaDok(d).x);

console.log('\n3. Duplikat berulang (Ctrl+D)');
const k1 = salinObjek(d, ['pa']);
cek('geseran bawaan bila belum ada salinan', JSON.stringify(geserUlang(d, null, ['pa'])) === JSON.stringify({ x: 8, y: 8 }));
const t1 = tempelKlip(d, k1, { x: 0, y: 0 });
cek('tempel dengan geseran x/y terpisah (Ctrl+seret)', t1.dok.perangkat[3].x === pa.x && t1.dok.perangkat[3].y === pa.y);
const digeser = { ...t1.dok, perangkat: t1.dok.perangkat.map(p => (p.id === t1.ids[0] ? { ...p, x: p.x + 30 } : p)) };
const g = geserUlang(digeser, { asal: ['pa'], salinan: t1.ids }, t1.ids);
cek('salinan digeser 30 ke kanan → Ctrl+D berikutnya ikut 30 ke kanan', g.x === 30 && g.y === 0);
cek('pilihan berbeda → kembali ke geseran bawaan', geserUlang(digeser, { asal: ['pa'], salinan: t1.ids }, ['pb']).x === 8);

async function lanjut() {
  console.log('\n4. Ujung & tebal garis kabel');
  const kb = { ...kabelBaru('pa', 'pb'), id: 'kb' };
  cek('bawaan tidak berubah: titik di awal, panah di akhir; dua arah = titik', ujungAwal(kb, true) === 'titik' && ujungAkhir(kb) === 'panah' && ujungAkhir({ ...kb, duaArah: true }) === 'titik');
  const t = [{ x: 0, y: 0 }, { x: 20, y: 0 }];
  const u = keduaUjung(t, 'panah', 'berlian', '#000', 0.5, 2);
  cek('panah di awal & belah ketupat di akhir: garis dipendekkan di kedua ujung', u.titik[0].x > 0 && u.titik[1].x < 20 && (u.svg.match(/<path/g) ?? []).length === 2);
  cek('tanpa ujung: garis utuh, tanpa bentuk', keduaUjung(t, 'tidak', 'tidak', '#000', 0.5).svg === '');
  const pendek = (s: number) => 20 - keduaUjung(t, 'tidak', 'panah', '#000', 0.5, s).titik[1].x;
  cek('ukuran ujung ×2 = panah 2× lebih panjang', Math.abs(pendek(2) - 2 * pendek(1)) < 0.02);
  cek('nilai tidak sah dibuang, tebal dijepit', JSON.stringify(bersihkanGayaUjung({ ujungAwal: 'x', ujungAkhir: 'terbuka', tebal: 9 })) === JSON.stringify({ ujungAkhir: 'terbuka', tebal: 2.5 }));
  const dk = { ...d, kabel: [{ ...kb, ujungAkhir: 'terbuka' as const, ujungAwal: 'tidak' as const, tebal: 1.2 }] };
  const g = svgKabel(dk, geometri(dk)).garis;
  cek('SVG lembar: tebal & ujung terbuka ikut tergambar', g.includes('stroke-width="1.2"') && g.includes('stroke-linejoin="miter"') && !g.includes('<circle'));
  cek('tersimpan & dibaca ulang', bersihkanDok(JSON.parse(JSON.stringify(dk)))?.kabel[0].ujungAkhir === 'terbuka');
  const vx = new TextDecoder().decode((await bacaZip(buatVsdx({ dok: dk, gambar: new Map() }))).get('visio/pages/page1.xml'));
  cek('Visio: jenis panah ikut', vx.includes(`<Cell N='EndArrow' V='${panahVisio('terbuka')}'/>`) && vx.includes("<Cell N='BeginArrow' V='0'/>"));

  console.log('\n5. Pilihan sheet saat ekspor');
  cek('Full Detail bawaan: Sheet 2 & 3 ikut; Simple: hanya Sheet 1', pakaiSheet2({}) && pakaiSheet3({}) && !pakaiSheet2({ simple: true }) && !pakaiSheet3({ simple: true }));
  const dd = { ...d, kabel: [kb] };
  const v1 = await bacaZip(buatVsdx({ dok: dd, gambar: new Map(), sheet2: false })), v2 = await bacaZip(buatVsdx({ dok: dd, gambar: new Map() }));
  cek('Visio hanya Sheet 1 bila Sheet 2 tidak dipilih', !v1.has('visio/pages/page2.xml') && v2.has('visio/pages/page2.xml'));
  const lembar = async (m: MasukanExcel) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load((await bukuExcel(m)) as never); return wb.worksheets.map(w => w.name); };
  const semua = await lembar({ dok: dd }), tanpaBoq = await lembar({ dok: dd, sheet3: false }), hanya1 = await lembar({ dok: dd, sheet2: false, sheet3: false });
  cek('Excel: Sheet 3 BOQ bisa dilepas', semua.length > tanpaBoq.length && !tanpaBoq.some(n => /BOQ/i.test(n)), semua.join('|'));
  cek('Excel: hanya Sheet 1', hanya1.every(n => !/Koneksi|BOQ/i.test(n)) && semua.some(n => /Koneksi/i.test(n)), hanya1.join('|'));

  console.log('\n6. Kelompok & kunci posisi');
  const dg = kelompokkan(d, ['pa', 'pb', 'tt']);
  const g0 = dg.perangkat[0].grup;
  cek('kelompokkan: anggota punya id grup sama', !!g0 && dg.perangkat[1].grup === g0 && dg.teks[0].grup === g0 && !dg.perangkat[2].grup);
  cek('klik satu anggota = seluruh kelompok terpilih', perluasGrup(dg, ['pa']).sort().join() === 'pa,pb,tt');
  cek('pisahkan', !pisahkan(dg, ['pa', 'pb', 'tt']).perangkat.some(p => p.grup));
  const tg = tempelKlip(dg, salinObjek(dg, ['pa', 'pb', 'tt']));
  const gBaru = tg.dok.perangkat.find(p => p.id === tg.ids[0])?.grup;
  cek('salinan kelompok = kelompok baru terpisah', !!gBaru && gBaru !== g0 && perluasGrup(tg.dok, [tg.ids[0]]).length === 3);
  const dkunci = aturKunci(dg, ['pa'], true);
  cek('terkunci tidak ikut digeser / diseret', !posisiAwal(dkunci, ['pa', 'pb']).has('pa') && posisiAwal(dkunci, ['pa', 'pb']).has('pb') && terkunci(dkunci, 'pa'));
  cek('kelompok & kunci tersimpan', (() => { const b = bersihkanDok(JSON.parse(JSON.stringify(dkunci)))!; return b.perangkat[0].kunci === true && b.perangkat[1].grup === g0; })());

  console.log(`\n${lulus} lulus, ${gagal} gagal`);
  if (gagal) process.exit(1);
}
void lanjut();
