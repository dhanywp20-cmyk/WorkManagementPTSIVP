import { bersihkanKoneksi, type DataKoneksi, KONEKSI_AWAL, susunKoneksi } from '../app/(portal)/tools-team/_components/led/koneksi/data';
import { svgKoneksi } from '../app/(portal)/tools-team/_components/led/koneksi/svg';
import { ringkasanKoneksi, ringkasanKoneksiMulti, seksiCetakKoneksi } from '../app/(portal)/tools-team/_components/led/koneksi/teks';
import { bersihkanUrutan, nomoriModul, polaDari, teksUrutan, tukarModul, urutanPakai, urutanPola } from '../app/(portal)/tools-team/_components/led/koneksi/urutan-modul';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const sama = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const modul = (kolom: number, baris: number): DataKoneksi => ({
  kolom, baris, wUnit: 320, hUnit: 160, pxX: 128, pxY: 64, satuan: 'modul', pxPerPort: 650_000, portIdeal: 1, ppkHw: 4, namaHw: 'VX400 Pro', refresh: 60, bit: 8,
});
const nomorSvg = (svg: string) => [...svg.matchAll(/>M(\d+)<\/text>/g)].map(x => Number(x[1]));

console.log('\n1. Pola, tukar, dan nomori ulang');
{
  cek('bawaan kiri atas mendatar = 1..6', sama(urutanPola(2, 3, { mulai: 'kiri-atas', arah: 'horizontal', bolak: false }), [1, 2, 3, 4, 5, 6]));
  cek('kanan bawah tegak', sama(urutanPola(2, 3, { mulai: 'kanan-bawah', arah: 'vertikal', bolak: false }), [6, 3, 5, 2, 4, 1]));
  cek('zigzag mendatar', sama(urutanPola(2, 3, { mulai: 'kiri-atas', arah: 'horizontal', bolak: true }), [1, 2, 4, 3, 5, 6]));
  cek('pola terbaca kembali, acak = custom', polaDari([6, 3, 5, 2, 4, 1], 2, 3)?.mulai === 'kanan-bawah' && polaDari([2, 1, 3, 4, 5, 6], 2, 3) === null);
  cek('tukar dua modul', sama(tukarModul([1, 2, 3, 4], 0, 3), [4, 2, 3, 1]));
  cek('nomori ulang, modul terakhir terisi sendiri', nomoriModul([3, 2], 4) === null && sama(nomoriModul([3, 2, 0], 4), [3, 4, 2, 1]));
  cek('teks per baris', teksUrutan([5, 6, 3, 4, 1, 2], 2) === 'M5 M6 / M3 M4 / M1 M2');
}

console.log('\n2. Simpan & buka file');
{
  const u = { kol: 2, no: [5, 6, 3, 4, 1, 2] };
  cek('bolak-balik simpan utuh', sama(bersihkanKoneksi(JSON.parse(JSON.stringify({ ...KONEKSI_AWAL, urutanModul: u }))).urutanModul, u));
  cek('file lama tanpa urutan = bawaan', bersihkanKoneksi({ rcKol: 2, rcBaris: 3 }).urutanModul === null);
  cek('isian rusak ditolak', [{ kol: 2, no: [1, 1, 2, 3] }, { kol: 3, no: [1, 2, 3, 4] }, { kol: 0, no: [1, 2] }, { kol: 2, no: 'x' }, [1, 2], null].every(x => bersihkanUrutan(x) === null));
  cek('ukuran RC berubah: urutan lama tidak dipaksakan', !urutanPakai(u, 3, 2).custom && !urutanPakai(u, 2, 4).custom && urutanPakai(u, 2, 3).custom);
}

console.log('\n3. Gambar, cetak, ringkasan');
{
  const d = modul(13, 14), awal = { ...KONEKSI_AWAL, rcKol: 2, rcBaris: 3 }, s = { ...awal, urutanModul: { kol: 2, no: [5, 6, 3, 4, 1, 2] } };
  cek('gambar bawaan tetap M1..M6', sama(nomorSvg(svgKoneksi(d, susunKoneksi(d, awal))), [1, 2, 3, 4, 5, 6]));
  const svg = svgKoneksi(d, susunKoneksi(d, s));
  cek('gambar ikut urutan custom + keterangan', sama(nomorSvg(svg), [5, 6, 3, 4, 1, 2]) && svg.includes('Urutan modul disesuaikan dengan lapangan'));
  cek('cetak ikut urutan custom', seksiCetakKoneksi(d, s).some(x => x.jenis === 'gambar' && x.svg.some(g => sama(nomorSvg(g), [5, 6, 3, 4, 1, 2]))));
  cek('ringkasan hanya menulis bila custom', ringkasanKoneksi(d, s).includes('M5 M6 / M3 M4 / M1 M2') && !ringkasanKoneksi(d, awal).includes('Urutan modul'));
  const multi = ringkasanKoneksiMulti([{ nama: 'Screen 1', d, s: awal }, { nama: 'Screen 2', d, s }], false);
  cek('multi screen: urutan per screen', multi.split('Urutan modul').length === 2 && multi.indexOf('Urutan modul') > multi.indexOf('Screen 2'));
  const kabel = (x: typeof awal) => susunKoneksi(d, x).hasil;
  cek('kabel & beban port tidak berubah', sama(kabel(awal), kabel(s)));
  const rapat = susunKoneksi(d, { ...KONEKSI_AWAL, rcKol: 4, rcBaris: 8 });
  cek('modul banyak: nomor tetap tampil', nomorSvg(svgKoneksi(d, rapat)).length === 32);
}

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
