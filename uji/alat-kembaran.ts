import { GRUP_KONVERSI, konversi, teksAwg, fKonversi } from '../lib/av/hitung/konversi';
import { hitungLogistik, isiCaseAwal, kolomPerBarAwal } from '../lib/av/led/logistik';
import { daftarLabel, htmlLabel, isiQr } from '../lib/checklist/label-qr';
import { skorBanding, terbaikBanding, barisBanding } from '../lib/pustaka/banding';
import { jenisPustaka, type EntriPustaka } from '../lib/pustaka/inti';
import { hitungProyeksi } from '../lib/av/proyektor/proyeksi-cepat';
import { buangBarisSama, hitungUnggul, jumlahBarisSama, labelProduk } from '../lib/perbandingan/rapikan';
import type { KartuBanding } from '../lib/perbandingan/inti';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const dekat = (a: number, b: number, tol = 1e-3) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const v = (k: string, n: number, u: string) => Object.fromEntries(konversi(GRUP_KONVERSI.find(g => g.k === k)!, n, u).map(r => [r.k, r.nilai]));

console.log('\nKonversi satuan, logistik LED, label QR, terbaik Pustaka');
const p = v('panjang', 10, 'ft');
cek('10 ft = 3,048 m = 120 in', dekat(p.m, 3.048) && dekat(p.in, 120) && dekat(p.cm, 304.8));
const l = v('level', 4, 'dBu');
cek('+4 dBu = 1,228 Vrms = +1,78 dBV', dekat(l.V, 1.2277) && dekat(l.dBV, 1.782, 2e-3));
const c = v('level', -10, 'dBV');
cek('-10 dBV = 0,316 V = -7,78 dBu', dekat(c.V, 0.31623) && dekat(c.dBu, -7.78, 2e-3));
const d = v('daya', 1500, 'W');
cek('1.500 W = 5.118 BTU/h ≈ 0,57 PK', dekat(d.BTU, 5118.2) && dekat(d.PK, 0.5687, 2e-3) && dekat(d.kW, 1.5));
cek('94 dB SPL = 1 Pa', dekat(v('spl', 94, 'dB').Pa, 1.0024));
const k = v('kabel', 14, 'awg');
cek('AWG 14 = 2,08 mm², diameter 1,63 mm', dekat(k.mm2, 2.0813) && dekat(k.dmm, 1.6279));
cek('2,5 mm² ≈ AWG 13; nama AWG nol', Math.round(v('kabel', 2.5, 'mm2').awg) === 13 && teksAwg(-3) === '4/0' && teksAwg(0) === '1/0' && teksAwg(12.2) === '12');
cek('16 fL = 54,8 nits; 50 fc = 538 lux', dekat(v('luminansi', 16, 'fL').nit, 54.82) && dekat(v('iluminansi', 50, 'fc').lux, 538.2));
cek('104 °F = 40 °C = 313,15 K', dekat(v('suhu', 104, 'F').C, 40) && dekat(v('suhu', 104, 'F').K, 313.15));
cek('6 dB = 2× tegangan, 3,98× daya', dekat(v('desibel', 6, 'dB').rv, 1.9953) && dekat(v('desibel', 6, 'dB').rp, 3.9811));
cek('100 Hz = 3,43 m; 8 Mbps = 1 MB/s = 3,6 GB/jam', dekat(v('frekuensi', 100, 'Hz').lm, 3.43) && dekat(v('data', 8, 'Mbps').MBs, 1) && dekat(v('data', 8, 'Mbps').GBjam, 3.6));
cek('nilai tak sah jadi "-" (log nol)', fKonversi(v('level', 0, 'V').dBu) === '-' && fKonversi(v('kabel', 0, 'mm2').awg) === '-');

const lg = hitungLogistik({ jumlahCab: 24, kolom: 6, baris: 4, beratCab: 8, lebarCabM: 0.5, mode: 'gantung', sparePersen: 3, isiCase: 6, beratCaseKg: 40,
  kolomPerBar: 2, beratBarKg: 8, barPerTitik: 1, faktorAman: 1.5 });
cek('logistik: spare dibulatkan naik, case & berat kirim', lg.spare === 1 && lg.cabKirim === 25 && lg.jumlahCase === 5 && lg.beratKirimKg === 25 * 8 + 5 * 40 + 3 * 8);
cek('rigging: bar, titik, beban per titik, hoist 250 kg', lg.bar === 3 && lg.titik === 3 && dekat(lg.bebanPerTitikKg, 72) && lg.hoistKg === 250 && lg.bebanKolomKg === 32);
const berat = hitungLogistik({ jumlahCab: 200, kolom: 20, baris: 10, beratCab: 30, lebarCabM: 0.5, mode: 'gantung', sparePersen: 0, isiCase: 4, beratCaseKg: 40,
  kolomPerBar: 2, beratBarKg: 8, barPerTitik: 5, faktorAman: 1.5 });
cek('beban terlalu besar -> tanpa saran hoist', berat.titik === 2 && berat.hoistKg === null);
const tumpuk = hitungLogistik({ ...lg, jumlahCab: 24, kolom: 6, baris: 4, beratCab: 8, lebarCabM: 0.5, mode: 'tumpuk', sparePersen: 0, isiCase: 6, beratCaseKg: 40, kolomPerBar: 2, beratBarKg: 8, barPerTitik: 1, faktorAman: 1.5 });
cek('ground stack: tanpa titik gantung', tumpuk.titik === 0 && tumpuk.hoistKg === null && tumpuk.bar === 3);
cek('tebakan awal case & bar per ukuran kabinet', isiCaseAwal(0.5, 0.5) === 6 && isiCaseAwal(0.5, 1) === 4 && kolomPerBarAwal(0.5) === 2 && kolomPerBarAwal(0.96) === 1);

const dok = { nomor: 'PO-12', project: 'RS A', items: [
  { id: '1', nama: 'AUDIO', spek: '', qty: '', satuan: '', ket: '', status: '' as const, grup: true },
  { id: '2', nama: 'Speaker plafon', spek: '6 inch', qty: '10 pcs', satuan: 'pcs', ket: '', status: '' as const },
  { id: '3', nama: 'Amplifier', spek: '', qty: '1', satuan: 'unit', ket: '', status: '' as const, sn: 'AMP123' },
] };
cek('label: judul grup dilewati, satu per barang', daftarLabel(dok, { hanyaSn: false, ulangQty: false }).length === 2);
const ulang = daftarLabel(dok, { hanyaSn: false, ulangQty: true });
cek('label: ulang sesuai qty (tanpa SN) bernomor', ulang.length === 11 && ulang[9].sub.endsWith('10/10') && ulang[9].teks.includes('Unit 10/10'));
cek('label: hanya ber-SN', daftarLabel(dok, { hanyaSn: true, ulangQty: true }).map(x => x.sn).join() === 'AMP123');
cek('isi QR memuat nama, SN, dokumen, project', isiQr(dok.items[2], dok) === 'Amplifier\nSN: AMP123\nDok: PO-12\nProject: RS A');
const html = htmlLabel([{ judul: '<b>x</b>', sn: '1', sub: '', qr: 'data:image/png;base64,AA' }], 'a4-24', 'Uji');
cek('HTML label aman (escape) & ukuran A4', html.includes('&lt;b&gt;x&lt;/b&gt;') && html.includes('size:A4') && html.includes('repeat(3,70mm)'));

cek('terbaik: lebih tinggi lebih baik, seri dua', terbaikBanding([5000, 6000, 6000], 1)?.join() === '1,2');
cek('terbaik: lebih rendah, kosong, atau sama semua', terbaikBanding([300, 250], -1)?.join() === '1' && terbaikBanding([300, undefined], -1) === undefined && terbaikBanding([5, 5], 1) === undefined);
const pj = jenisPustaka('proyektor')!;
const en = (id: string, lumen: number, watt: number): EntriPustaka => ({ id, jenis: 'proyektor', nama: id, data: { lumen, watt, throwMin: 1.2, throwMaks: 1.5 } } as unknown as EntriPustaka);
const bb = barisBanding(pj, [en('A', 6000, 400), en('B', 5000, 300)]);
cek('baris banding membawa arah & skor menang', bb.find(r => r.k === 'lumen')?.terbaik?.join() === '0' && bb.find(r => r.k === 'watt')?.terbaik?.join() === '1'
  && !bb.find(r => r.k === 'throwMin')?.terbaik && skorBanding(bb, 2).join() === '1,1');

const pr = { lumen: 5000, trMin: 1.2, trMaks: 1.5, rasio: 16 / 10, gain: 1, lebarM: 3, jarakM: 4.5, shiftAtas: 50, shiftBawah: 0, shiftH: 10 };
const pl = hitungProyeksi({ ...pr, mode: 'lebar' });
cek('proyeksi: lebar 3 m -> jarak 3,6-4,5 m, 5000 lm -> ±283 nits', dekat(pl.dekatM, 3.6) && dekat(pl.jauhM, 4.5) && dekat(pl.besar.nits, 282.9, 2e-3) && dekat(pl.shiftAtasM, 0.9375) && dekat(pl.shiftHM, 0.3));
const pj2 = hitungProyeksi({ ...pr, mode: 'jarak', b: 0.1 });
cek('proyeksi: jarak 4,5 m -> lebar 3,07-3,83 m (koreksi b)', dekat(pj2.kecil.lebarM, 3.0667) && dekat(pj2.besar.lebarM, 3.8333) && pj2.besar.nits < pj2.kecil.nits);
const nv = (teks: string, unggul = false) => ({ teks, status: 'ada' as const, ...(unggul && { unggul }) });
const kb = { produk: [{ merek: 'A' }, { merek: 'B' }], bagian: [
  { judul: 'Umum', baris: [{ spesifikasi: 'Garansi', nilai: [nv('3 Tahun'), nv('3 tahun ')] }, { spesifikasi: 'Lumen', nilai: [nv('6000', true), nv('5000')] }] },
  { judul: 'Lain', baris: [{ spesifikasi: 'Warna', nilai: [nv('Putih'), nv('putih')] }] },
] } as unknown as KartuBanding;
const rapi = buangBarisSama(kb);
cek('rapikan: baris sama dibuang, bagian kosong ikut hilang', jumlahBarisSama(kb) === 2 && rapi.bagian.length === 1 && rapi.bagian[0].baris.length === 1 && hitungUnggul(kb).join() === '1,0');
const kembar = { ...kb, produk: [{ merek: 'Newline', nama: 'TT-6526QELT' }, { merek: 'Newline', nama: 'TT-6523QA' }] } as unknown as KartuBanding;
cek('rapikan: merek sama -> label pakai nama model', labelProduk(kembar).join() === 'TT-6526QELT,TT-6523QA' && labelProduk(kb).join() === 'A,B');

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
