import { batasIsiPipa, hitungKonduit, luasLingkaran, PIPA_EMT, type IsianKonduit } from '../lib/av/perangkat/konduit';
import { hitungMikrofon, penguranganNom, radiusCakupan, type IsianMikrofon } from '../lib/av/audio/mikrofon';
import { ALAT_FILE } from '../lib/tools/berkas';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const dekat = (a: number, b: number, tol = 1e-3) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

console.log('\nIsi pipa / tray kabel');
cek('batas isi NEC Bab 9 Tabel 1: 53% / 31% / 40%', batasIsiPipa(1) === 0.53 && batasIsiPipa(2) === 0.31 && batasIsiPipa(3) === 0.4 && batasIsiPipa(20) === 0.4);
cek('Ø dalam EMT 1" = 1,049 in = 26,6 mm, 3/4" = 0,824 in = 20,9 mm', PIPA_EMT.find(p => p.v === '1')!.d === 26.6 && PIPA_EMT.find(p => p.v === '3/4')!.d === 20.9);
cek('ukuran EMT urut naik', PIPA_EMT.every((p, i) => i === 0 || p.d > PIPA_EMT[i - 1].d));
const dasar: IsianKonduit = { jenis: 'pipa', pipa: '1', dalamManual: 0, lebarTray: 0, tinggiTray: 0, batasTray: 40, kabel: [{ id: 'a', nama: 'UTP', od: 6, qty: 4 }] };
const h = hitungKonduit(dasar);
cek('4 × Ø6 mm = 113,1 mm²; pipa 1" = 555,7 mm²', dekat(h.luasKabel, 4 * luasLingkaran(6)) && dekat(h.luasJalur, 555.72, 1e-3));
cek('isi 20,4% ≤ 40% → aman', dekat(h.isi, 0.2035, 2e-3) && h.aman);
cek('saran EMT terkecil = 3/4" (isi 32,9%)', h.saranPipa?.v === '3/4');
cek('radius tekuk = 4 × OD terbesar', h.radiusTekuk === 24);
const penuh = hitungKonduit({ ...dasar, pipa: '1/2', kabel: [{ id: 'a', nama: 'UTP', od: 6.2, qty: 4 }] });
cek('4 × Ø6,2 di EMT 1/2" terlalu penuh', !penuh.aman && penuh.isi > 0.4);
const satu = hitungKonduit({ ...dasar, pipa: 'manual', dalamManual: 10, kabel: [{ id: 'a', nama: 'X', od: 7, qty: 1 }] });
cek('satu kabel memakai batas 53%', satu.batas === 0.53 && satu.aman);
const besar = hitungKonduit({ ...dasar, pipa: 'manual', dalamManual: 10, kabel: [{ id: 'a', nama: 'X', od: 12, qty: 1 }] });
cek('OD ≥ Ø dalam → tidak aman', !besar.aman);
const kosong = hitungKonduit({ ...dasar, kabel: [] });
cek('tanpa kabel: isi 0, tanpa saran pipa', kosong.isi === 0 && kosong.saranPipa === null);
const tray = hitungKonduit({ ...dasar, jenis: 'tray', lebarTray: 100, tinggiTray: 50, batasTray: 40, kabel: [{ id: 'a', nama: 'UTP', od: 6, qty: 50 }] });
cek('tray 100 × 50 mm, 50 × Ø6 = 28,3% → aman', dekat(tray.isi, 50 * luasLingkaran(6) / 5000) && tray.aman && tray.batas === 0.4);
cek('qty pecahan dibulatkan ke bawah', hitungKonduit({ ...dasar, kabel: [{ id: 'a', nama: 'U', od: 6, qty: 2.7 }] }).jumlah === 2);

console.log('\nCakupan mikrofon');
cek('jari-jari = (2,8 - 1,2) × tan 60° = 2,77 m', dekat(radiusCakupan(2.8, 1.2, 120), 1.6 * Math.tan(Math.PI / 3)));
cek('mic di bawah mulut → 0', radiusCakupan(1, 1.2, 120) === 0 && radiusCakupan(3, 1.2, 180) === 0);
const mik: IsianMikrofon = { panjang: 8, lebar: 5, tinggiPlafon: 2.8, tinggiMulut: 1.2, cara: 'sudut', sudut: 120, sisiKotak: 6, peserta: 12, micTerbuka: 1 };
const hm = hitungMikrofon(mik);
cek('area per mic = r√2 = 3,92 m → 3 × 2 = 6 mic', dekat(hm.sisi, hm.radius * Math.SQRT2) && hm.kolom === 3 && hm.baris === 2 && hm.jumlah === 6);
cek('titik di tengah tiap area', hm.titik.length === 6 && dekat(hm.titik[0].x, 8 / 6) && dekat(hm.titik[0].y, 1.25) && dekat(hm.titik[5].x, 8 * 5 / 6));
cek('2 peserta per mic', dekat(hm.pesertaPerMic, 2));
const kotak = hitungMikrofon({ ...mik, cara: 'kotak', sisiKotak: 4 });
cek('area datasheet 4 × 4 m: 8 × 5 m → 2 × 2', kotak.jumlah === 4 && kotak.radius === 0);
cek('pas tepat tidak menambah mic (8 / 4 = 2)', hitungMikrofon({ ...mik, cara: 'kotak', sisiKotak: 4, lebar: 4 }).jumlah === 2);
cek('NOM: 2 mic −3 dB, 4 mic −6 dB, 1 mic 0', dekat(penguranganNom(2), 3.0103) && dekat(penguranganNom(4), 6.0206) && penguranganNom(1) === 0);
cek('ruang kosong → 0 mic', hitungMikrofon({ ...mik, panjang: 0 }).jumlah === 0);

console.log('\nSimpan berkas');
cek('berkas Pipa & Tray dan Mikrofon bisa disimpan', ALAT_FILE.includes('av-konduit' as never) && ALAT_FILE.includes('av-mikrofon' as never));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
