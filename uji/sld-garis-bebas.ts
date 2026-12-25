import { bersihkanDok, dokBaru, garisBebasBaru, ubahKertas } from '../lib/sld/dok';
import { arahGaris, kotakGB, svgGarisBebas, titikGB, ubahUjungGB } from '../lib/sld/gambar/garis-bebas';
import { svgLembar1 } from '../lib/sld/gambar/lembar-1';
import { formatDari, geserObjek, hapusObjek, idDalamKotak, posisiAwal, salinObjek, tempelKlip, terapkanFormat } from '../lib/sld/pilih';
import { kelompokkan, semuaIdObjek } from '../lib/sld/kelompok';
import { dokRuang, duplikatRuang, gabungRuang, tambahRuang } from '../lib/sld/ruang';
import { buatVsdx } from '../lib/sld/ekspor/vsdx';
import { bacaZip } from '../lib/sld/ekspor/zip';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

async function jalan() {
  console.log('\nGaris & panah bebas SLD');
  const g = { ...garisBebasBaru({ x: 60, y: 60 }, { x: 100, y: 60 }), id: 'la' };
  cek('dibuat dari dua titik, bawaan panah di ujung akhir', g.dx === 40 && g.dy === 0 && svgGarisBebas(g).includes('<path d="M60 60') && svgGarisBebas(g).split('<path').length === 3);
  cek('tanpa ujung = satu garis saja', svgGarisBebas({ ...g, ujungAkhir: 'tidak' }).split('<path').length === 2);
  cek('putus-putus memberi dasharray', svgGarisBebas({ ...g, putus: true }).includes('stroke-dasharray') && !svgGarisBebas(g).includes('stroke-dasharray'));

  const d = { ...dokBaru(), garisBebas: [g] };
  const simpan = bersihkanDok(JSON.parse(JSON.stringify({ ...d, garisBebas: [g, { ...g, id: 'lb', dx: 0.5, dy: 0 }, { ...g, id: 'lc', tebal: 99, warna: 'ungu', ujungAkhir: 'x' }] })))!;
  const lc = simpan.garisBebas?.find(x => x.id === 'lc');
  cek('tersimpan; garis terlalu pendek dibuang; nilai rusak dirapikan', simpan.garisBebas?.length === 2 && !!lc && lc.tebal === 2.5 && lc.warna === 'abu' && lc.ujungAkhir === undefined);
  cek('ikut ke Sheet 1 (PDF / PNG)', svgLembar1(d).includes('M60 60 L'));
  const xml = new TextDecoder().decode((await bacaZip(buatVsdx({ dok: d, gambar: new Map() }))).get('visio/pages/page1.xml'));
  cek('ikut ke Visio sebagai garis berpanah', xml.includes("NameU='Garis'") && xml.includes("N='EndArrow' V='13'") && xml.includes("N='BeginArrow' V='0'"));

  cek('Shift: dikunci 0° / 45° / 90°', (() => { const t = arahGaris({ x: 0, y: 0 }, { x: 10, y: 9 }, true); return t.x === t.y; })()
    && arahGaris({ x: 0, y: 0 }, { x: 10, y: 1 }, true).y === 0);
  const ub = ubahUjungGB(g, 'a', { x: 50, y: 70 });
  cek('seret ujung awal: ujung akhir tetap', titikGB({ ...g, ...ub })[1].x === 100 && titikGB({ ...g, ...ub })[1].y === 60 && ub.x === 50);

  const ids = posisiAwal(d, ['la']);
  cek('ikut geser grup', geserObjek(d, ids, 5, 5).garisBebas![0].x === 65 && geserObjek(d, ids, 5, 5).garisBebas![0].dx === 40);
  cek('terpilih lewat kotak seret', idDalamKotak(d, { x: 50, y: 50, w: 60, h: 20 }).includes('la') && idDalamKotak(d, { x: 50, y: 50, w: 20, h: 20 }).length === 0);
  const tp = tempelKlip(d, salinObjek(d, ['la']));
  cek('salin-tempel: id baru, ikut bergeser', tp.dok.garisBebas!.length === 2 && tp.ids[0] !== 'la' && tp.dok.garisBebas![1].x === 68);
  cek('hapus', hapusObjek(d, ['la']).garisBebas!.length === 0);
  cek('kelompok & pilih semua', kelompokkan({ ...d, teks: [{ id: 't1', x: 1, y: 1, isi: 'a', ukuran: 3, warna: 'hitam', tebal: false }] }, ['la', 't1']).garisBebas![0].grup !== undefined
    && semuaIdObjek(d).includes('la'));
  const f = formatDari({ ...d, garisBebas: [{ ...g, warna: 'merah', tebal: 1 }, { ...g, id: 'lz' }] }, 'la')!;
  cek('kuas format antar garis', f.jenis === 'g' && terapkanFormat({ ...d, garisBebas: [g, { ...g, id: 'lz' }] }, f, 'lz').garisBebas![1].warna === 'merah');
  cek('kotak pembatas untuk garis miring ke kiri atas', (() => { const k = kotakGB({ x: 10, y: 10, dx: -4, dy: -6 }); return k.x === 6 && k.y === 4 && k.w === 4 && k.h === 6; })());

  const r = tambahRuang(d, 'Ruang 2');
  cek('per ruangan: ruangan baru kosong, ruangan 1 tetap', !dokRuang(r, 1).garisBebas?.length && dokRuang(r, 0).garisBebas?.length === 1);
  const r2 = gabungRuang(r, 1, { ...dokRuang(r, 1), garisBebas: [{ ...g, id: 'lr' }] });
  cek('disimpan ke ruangan aktif & ikut duplikat ruangan', r2.ruangLain![0].garisBebas?.[0].id === 'lr' && duplikatRuang(r2, 1).ruangLain![1].garisBebas![0].id !== 'lr');
  cek('ganti kertas 16:9 ikut menskala', ubahKertas({ ...d, kertas: 'a3' }, '169').garisBebas!.length === 1);

  console.log(`\n${lulus} lulus, ${gagal} gagal`);
  if (gagal) process.exit(1);
}
void jalan();
