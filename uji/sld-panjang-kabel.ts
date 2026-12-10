import { contohVoiceKamar } from '../lib/sld/contoh';
import { bersihkanDok } from '../lib/sld/dok';
import { adaPanjang, panjangKabelSah, rekapKabel, teksMeter, teksRekap } from '../lib/sld/panjang-kabel';
import { barisKoneksi, rekapKoneksi } from '../lib/sld/turunan';
import { isiLembar2, JUDUL_REKAP } from '../lib/sld/lembar2';
import { bagianKabelBoq, htmlBoq } from '../lib/sld/boq';
import { dokRuang, gabungRuang, tambahRuang } from '../lib/sld/ruang';
import type { DokSLD } from '../lib/sld/tipe';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

console.log('\nSLD: panjang kabel per koneksi, rekap & BOQ');
cek('nilai panjang dibersihkan: koma, negatif, kosong, batas 10 km, 0,1 m', panjangKabelSah('12,5') === 12.5 && panjangKabelSah(-3) === undefined && panjangKabelSah('') === undefined
  && panjangKabelSah(0) === undefined && panjangKabelSah(99999) === 10000 && panjangKabelSah(3.14159) === 3.1 && panjangKabelSah('abc') === undefined);
cek('teks meter: format Indonesia, 0 = kosong', teksMeter(12.5) === '12,5 m' && teksMeter(1500) === '1.500 m' && teksMeter(0) === '');

const asli = contohVoiceKamar('Tim PTS') as DokSLD;
cek('dokumen tanpa panjang: Sheet 2 tanpa Rekap Kabel, BOQ tanpa seksi kabel', !adaPanjang(barisKoneksi(asli)) && !isiLembar2(asli).svg.includes('REKAP KABEL') && bagianKabelBoq(asli) === null
  && !htmlBoq(asli).includes('KABEL (total panjang'));
cek('kolom Panjang selalu ada di Daftar Koneksi', isiLembar2(asli).svg.includes('>Panjang<'));

const cat = asli.kabel.filter(c => c.media === 'Cat6 patch');
const d: DokSLD = { ...asli, kabel: asli.kabel.map(c => {
  if (c.id === cat[0].id) return { ...c, ke: { ...c.ke, panjang: 12.5 } };
  if (c.id === cat[1]?.id) return { ...c, ke: { ...c.ke, panjang: 8 } };
  return c;
}) };
const bk = barisKoneksi(d);
cek('baris koneksi membawa panjang & teks', bk.some(r => r.meter === 12.5 && r.panjang === '12,5 m') && bk.filter(r => r.meter > 0).length === 2);
const rk = rekapKoneksi(d), rCat = rk.find(r => r.kabel === 'Cat6 patch')!;
cek('rekap per jenis: total 20,5 m, koneksi lain dihitung belum diukur', rCat.meter === 20.5 && rCat.tanpaPanjang === rCat.koneksi - 2 && teksRekap(rCat).startsWith('20,5 m'));
cek('media sama beda huruf / spasi = satu baris rekap', rekapKabel([{ jenis: 'catx', media: 'Cat6  Patch', meter: 2 }, { jenis: 'catx', media: 'cat6 patch', meter: 3 }]).length === 1);
cek('media kosong memakai nama jenis kabel', rekapKabel([{ jenis: 'hdmi', media: '', meter: 5 }])[0].kabel === 'HDMI');
const s2 = isiLembar2(d).svgs.join('');
cek('Sheet 2: kolom Panjang terisi & tabel Rekap Kabel muncul', s2.includes('>12,5 m<') && s2.includes(JUDUL_REKAP) && s2.includes('>Total panjang<'));
const kb = bagianKabelBoq(d)!;
cek('BOQ: seksi B. KABEL, qty = meter dibulatkan ke atas, satuan m', kb.judul.startsWith('B. KABEL') && kb.baris.some(b => b.model === 'Cat6 patch' && b.qty === 21 && b.satuan === 'm'));
cek('BOQ: hanya kabel yang sudah diukur, keterangan belum diukur ikut', kb.baris.length === 1 && kb.baris[0].spek.includes('belum diukur'));
const hb = htmlBoq(d);
cek('BOQ HTML: seksi kabel setelah perangkat, harga kosong & total "-"', hb.indexOf('B. KABEL') > hb.indexOf('A. PERANGKAT UTAMA') && /<tr class="kabel">.*?<td class="harga"><\/td><td class="total">-<\/td><\/tr>/.test(hb));

const bersih = bersihkanDok(d)!;
cek('panjang tersimpan & lolos pembersihan dokumen', barisKoneksi(bersih).filter(r => r.meter > 0).length === 2);
cek('panjang sampah dibuang saat dibersihkan', !JSON.stringify(bersihkanDok({ ...d, kabel: d.kabel.map(c => ({ ...c, ke: { ...c.ke, panjang: 'x' as unknown as number } })) })!.kabel).includes('"panjang"'));

const bus = d.kabel.find(c => c.cabang.length);
if (bus) {
  const db: DokSLD = { ...d, kabel: d.kabel.map(c => (c.id === bus.id ? { ...c, ke: { ...c.ke, panjang: 3 }, cabang: c.cabang.map(u => ({ ...u, panjang: 4 })) } : c)) };
  const rb = barisKoneksi(db).filter(r => r.id === bus.id);
  cek('kabel bus: panjang per tujuan (K.1, K.2)', rb.length >= 2 && rb[0].meter === 3 && rb[1].meter === 4);
}

const pr = tambahRuang(d);
const pr2 = gabungRuang(pr, 1, { ...dokRuang(pr, 1), kabel: dokRuang(pr, 1).kabel.map(c => (c.media === 'Cat6 patch' ? { ...c, ke: { ...c.ke, panjang: 10 } } : c)) });
const kb2 = bagianKabelBoq(pr2);
cek('multi ruangan: seksi kabel setelah semua ruangan, total digabung', !!kb2 && kb2.judul.startsWith('C. KABEL') && (kb2.baris.find(b => b.model === 'Cat6 patch')?.qty ?? 0) >= 21, kb2?.judul);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
