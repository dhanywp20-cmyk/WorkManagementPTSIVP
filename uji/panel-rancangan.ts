import { type Hardware, SENDING_CARD, VIDEO_PROCESSOR } from '@/lib/av/hitung/inti';
import { PANEL_CONTROLLER } from '@/lib/av/led/panel-controller';
import { bersihkanRancangan, bertumpuk, dariPanelResmi, jumlahLanRancangan, MAKS_PORT_PANEL, nomorLan, type PanelRancangan, rancanganAwal, svgPanelRancangan, tambahPort, urutkanLan } from '@/lib/av/led/panel-rancangan';
import { jumlahLanPanel } from '@/lib/av/led/panel-controller';
import { BAWAAN_REF_LED, gabungPerubahan, selisihRef } from '@/lib/av/led/referensi';
import { bereskanKembar } from '@/lib/av/led/referensi-kembar';
import { bersihkanReferensiLED, bersihkanSvgKoneksi } from '@/lib/tools/desain-ruang';
import { bacaRefPakai, gabungRef } from '@/app/(portal)/tools-team/_components/led/ref-pakai';
import { type DataKoneksi, KONEKSI_AWAL, susunKoneksi } from '@/app/(portal)/tools-team/_components/led/koneksi/data';
import { gambarPanelKoneksi } from '@/app/(portal)/tools-team/_components/led/koneksi/panel';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, c: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n} ${c}`); } };

console.log('\n1. Menambah colokan');
const a = rancanganAwal(4);
cek('awal: 4 LAN + listrik, tidak bertumpuk', jumlahLanRancangan(a) === 4 && a.port.length === 5 && !bertumpuk(a).size);
const b = tambahPort(a, { j: 'hdmi', label: 'HDMI' }, 3);
cek('tambah 3 HDMI diberi nomor tulisan', b.kurang === 0 && b.panel.port.slice(5).map(p => p.label).join() === 'HDMI 1,HDMI 2,HDMI 3' && !bertumpuk(b.panel).size);
const penuh = tambahPort({ rak: 1, port: [] }, { j: 'rj45', label: '' }, 150);
cek('panel penuh memberi tahu sisanya', penuh.kurang > 0 && penuh.panel.port.length + penuh.kurang === 150, penuh.kurang);
cek('nomor LAN berurutan, HDMI tidak bernomor', nomorLan(b.panel, 3) === 4 && nomorLan(b.panel, 5) === 0);
const acak: PanelRancangan = { rak: 1, port: [{ j: 'rj45', x: 300, y: 13, label: 'c' }, { j: 'rj45', x: 20, y: 49, label: 'd' }, { j: 'rj45', x: 20, y: 15, label: 'a' }, { j: 'rj45', x: 100, y: 13, label: 'b' }] };
cek('urutkan nomor: kiri ke kanan, atas ke bawah', urutkanLan(acak).port.map(p => p.label).join('') === 'abcd', urutkanLan(acak).port.map(p => p.label).join(''));

console.log('\n2. Contoh dari tipe resmi');
for (const p of PANEL_CONTROLLER) {
  const r = dariPanelResmi(p);
  if (jumlahLanRancangan(r) !== jumlahLanPanel(p) || bertumpuk(r).size || !bersihkanRancangan(r)) cek(p.model, false, `${jumlahLanRancangan(r)}/${jumlahLanPanel(p)} tumpuk ${bertumpuk(r).size}`);
}
cek(`${PANEL_CONTROLLER.length} tipe resmi bisa jadi contoh, jumlah LAN sama, tidak bertumpuk`, gagal === 0);

console.log('\n3. Isian rusak atau berbahaya');
cek('bukan objek / tanpa colokan = tanpa gambar', bersihkanRancangan(null) === null && bersihkanRancangan({ rak: 1, port: [] }) === null && bersihkanRancangan('x') === null);
const kotor = bersihkanRancangan({ rak: 99, port: [{ j: 'bom', x: 1, y: 1, label: '' }, { j: 'hdmi', x: -500, y: 9999, label: '<script>alert(1)</script>xxxxxxxxxxxxxxxx' }, { j: 'rj45', x: NaN, y: 1, label: '' }] })!;
cek('jenis asing & angka rusak dibuang, posisi dijepit ke panel', kotor.rak === 9 && kotor.port.length === 1 && kotor.port[0].x === 4 && kotor.port[0].label.length === 24);
const svgKotor = svgPanelRancangan(kotor, '<b>x</b>', 'A&B', new Map());
cek('tulisan di-escape dan svg diterima server', !/<script|<b>/.test(svgKotor) && bersihkanSvgKoneksi(svgKotor) === svgKotor);
cek('jumlah colokan dibatasi', bersihkanRancangan({ rak: 9, port: Array.from({ length: 500 }, () => ({ j: 'hdmi', x: 9, y: 9, label: '' })) })!.port.length === MAKS_PORT_PANEL);

console.log('\n4. Tersimpan bersama Reference');
const kls: Hardware = { nama: 'KLS4C', maksPx: 2_600_000, port: 4, senderBawaan: true, ket: '', merek: 'Kystar' };
const ref = { ...BAWAAN_REF_LED, vp: [...VIDEO_PROCESSOR, kls] };
const isi = { ...ref, vp: ref.vp.map(h => (h.nama === 'KLS4C' ? { ...h, panel: b.panel } : h)) };
cek('gambar ikut lolos pembersihan server', JSON.stringify(bersihkanReferensiLED(JSON.parse(JSON.stringify(isi)))!.vp.at(-1)!.panel) === JSON.stringify(b.panel));
cek('mengubah gambar saja terhitung 1 perubahan', selisihRef(ref, isi).ubah === 1 && selisihRef(ref, isi).total === 1 && selisihRef(isi, isi).total === 0);
cek('gambar ikut saat digabung ke tim', !!gabungPerubahan({ dasar: ref, isi, sekarang: ref }).vp.at(-1)!.panel);
const kembar = { ...isi, vp: [...ref.vp, isi.vp.at(-1)!] };
const beres = bereskanKembar(kembar, ref).hasil.vp.filter(h => h.nama === 'KLS4C');
cek('membereskan baris kembar tidak membuang gambarnya', beres.length === 1 && !!beres[0].panel);

console.log('\n5. Dipakai berkas dan Screen Connection');
const lama = bacaRefPakai({ modul: ref.modul[0], vp: kls, kartu: null });
cek('berkas lama ikut memakai gambar terbaru dari Reference', !!gabungRef(isi, lama).vp.find(h => h.nama === 'KLS4C')!.panel);
const bawa = bacaRefPakai({ modul: ref.modul[0], vp: isi.vp.at(-1), kartu: null });
cek('berkas membawa gambarnya walau Reference belum punya', !!gabungRef(ref, bawa).vp.find(h => h.nama === 'KLS4C')!.panel);
const d: DataKoneksi = { kolom: 8, baris: 8, wUnit: 320, hUnit: 160, pxX: 128, pxY: 64, satuan: 'modul', pxPerPort: 650_000, portIdeal: 2, ppkHw: 4, namaHw: 'KLS4C', merekHw: 'Kystar', refresh: 60, bit: 8 };
const gambar = (x: Partial<DataKoneksi>, s = {}) => { const dd = { ...d, ...x }; return gambarPanelKoneksi(dd, susunKoneksi(dd, { ...KONEKSI_AWAL, ...s })).gambar; };
const jadi = gambar({ panelHw: b.panel })[0];
cek('gambar sendiri dipakai, port terpakai diberi P1', jadi.svg.includes('HDMI 2') && jadi.svg.includes('>P1<') && jadi.svg.includes('Kystar') && jadi.judul === 'KLS4C');
cek('tanpa gambar: panel sederhana', !gambar({})[0].svg.includes('HDMI'));
cek('jumlah LAN tidak sama: kembali ke panel sederhana', !gambar({ panelHw: b.panel, ppkHw: 6 })[0].svg.includes('HDMI'));
cek('gambar sendiri mengalahkan gambar resmi', gambar({ panelHw: b.panel, namaHw: 'VX400' })[0].svg.includes('HDMI 3'));
cek('controller cadangan ikut memakainya', gambar({ panelHw: b.panel }, { cadangan: 'controller' }).length === 2 && gambar({ panelHw: b.panel }, { cadangan: 'controller' })[1].svg.includes('>B1<'));
cek('sending card bawaan tanpa gambar tetap seperti semula', SENDING_CARD.every(h => !h.panel) && bersihkanReferensiLED(ref)!.kartu.every(h => !('panel' in h)));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
