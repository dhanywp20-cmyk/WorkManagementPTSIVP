import { readFileSync } from 'fs';
import { hitungSTI, jarakKritisM, kelasSTI, mtiOktaf, nilaiSTI, pembatasSTI, stiDariMti } from '../lib/av/audio/sti';
import { bebanUPS, kebutuhanBank, runtimeUPS } from '../lib/av/perangkat/ups';
import { pilihTransport } from '../lib/av/perangkat/transport';
import { bandwidthGbps } from '../lib/av/hitung/inti';

let lulus = 0, gagal = 0;
const dekat = (a: number, b: number, t = 0.01) => Math.abs(a - b) <= t;
const cek = (n: string, s: boolean, info?: unknown) => {
  if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info ?? ''); }
};
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const K = 'app/(portal)/tools-team/_components/av/';
const sti = (t: number, snr = 99) => stiDariMti(Array(7).fill(mtiOktaf(t, 0, snr)));

console.log('1. STI (MTF statistik IEC 60268-16)');
cek('tanpa gema & bising = 1', dekat(sti(0), 1));
cek('S/N 0 dB tanpa gema = 0,50; S/N 15 dB = 1', dekat(sti(0, 0), 0.5) && dekat(sti(0, 15), 1));
cek('medan gema murni RT 1 s ±0,59, RT 2 s ±0,44', dekat(sti(1), 0.588, 0.005) && dekat(sti(2), 0.437, 0.005), [sti(1), sti(2)]);
cek('STI turun saat RT naik', sti(0.5) > sti(1) && sti(1) > sti(2) && sti(2) > sti(4));
cek('jarak kritis 144 m³, RT 0,6 s, Q 2 = 1,25 m; 4 speaker = 0,62 m', dekat(jarakKritisM(144, 0.6, 2), 1.249) && dekat(jarakKritisM(144, 0.6, 2, 4), 0.624));
const dekatSpk = hitungSTI({ volumeM3: 144, rt60: 0.6, jarakM: 0.5, q: 2, snrDb: 25 });
const jauhSpk = hitungSTI({ volumeM3: 144, rt60: 0.6, jarakM: 8, q: 2, snrDb: 25 });
cek('pendengar dekat speaker > jauh (suara langsung)', dekatSpk.sti > jauhSpk.sti && dekatSpk.rasioDR > 1);
const terarah = hitungSTI({ volumeM3: 2000, rt60: 1.8, jarakM: 10, q: 20, snrDb: 20 }), omni = hitungSTI({ volumeM3: 2000, rt60: 1.8, jarakM: 10, q: 1, snrDb: 20 });
cek('speaker terarah (Q 20) memperbaiki STI ruang bergema', terarah.sti > omni.sti + 0.05, [terarah.sti, omni.sti]);
cek('ruang rapat 144 m³ RT 0,6 s 4 speaker: ±0,70 (Baik, kelas B)', dekat(hitungSTI({ volumeM3: 144, rt60: 0.6, jarakM: 3, q: 2, jumlahSpeaker: 4, snrDb: 25 }).sti, 0.698, 0.005));
cek('rating & kelas IEC', nilaiSTI(0.7).l === 'Baik' && nilaiSTI(0.5).l === 'Cukup' && nilaiSTI(0.2).l === 'Sangat buruk' && kelasSTI(0.7) === 'B' && kelasSTI(0.77) === 'A+' && kelasSTI(0.3) === 'U');
const bising = hitungSTI({ volumeM3: 144, rt60: 0.4, jarakM: 2, snrDb: 3 });
cek('pembatas: S/N 3 dB = bising, RT 2 s = gema', pembatasSTI(bising) === 'bising' && pembatasSTI(hitungSTI({ volumeM3: 800, rt60: 2, jarakM: 10, snrDb: 30 })) === 'gema');
cek('RT per oktaf diterima & STI tetap 0-1', (() => { const x = hitungSTI({ volumeM3: 300, rt60: [1.6, 1.3, 1, 0.9, 0.8, 0.7, 0.6], jarakM: 6, snrDb: 12 }); return x.sti > 0 && x.sti < 1 && x.mti.length === 7; })());

console.log('\n2. UPS (Peukert)');
const bank = { v: 12, ah: 9, seri: 2, paralel: 1 };
const r500 = runtimeUPS(500, bank);
cek('2 × 12 V 9 Ah seri, 500 W: bank 24 V, ±9,9 menit (bukan 17,6 linear)', r500.vBank === 24 && dekat(r500.menit, 9.9, 0.1), r500.menit);
cek('beban 100 W: ±68 menit', dekat(runtimeUPS(100, bank).menit, 68.3, 0.5));
cek('akhir umur (80%) memangkas runtime ±23%', dekat(runtimeUPS(500, bank, { kapasitas: 0.8 }).menit / r500.menit, 0.765, 0.005));
cek('dua string paralel > 2× runtime (efek Peukert)', runtimeUPS(500, { ...bank, paralel: 2 }).menit > 2 * r500.menit);
const perlu = kebutuhanBank(15, 660, bank, { kapasitas: 0.8 });
cek('660 W target 15 menit di akhir umur: 3 string (tambah 4 baterai)', perlu.paralel === 3 && perlu.tambahBaterai === 4, perlu);
cek('bank cukup -> tidak perlu tambah', kebutuhanBank(5, 300, bank).tambahBaterai === 0);
cek('tanpa beban = tak hingga, tanpa baterai = 0', runtimeUPS(0, bank).menit === Infinity && runtimeUPS(100, { ...bank, ah: 0 }).menit === 0);
cek('beban UPS diambil dari yang terberat (W atau VA)', dekat(bebanUPS(660, 733, 1000, 900).persen, 73.33) && bebanUPS(850, 944, 1000, 900).nada === 'awas' && bebanUPS(1000, 1111, 1000, 900).nada === 'buruk');

console.log('\n3. Pemilih extender / transport');
const g = (w: number, h: number, hz: number, bit = 8, c: '4:4:4' | '4:2:0' = '4:4:4') => bandwidthGbps(w, h, hz, bit, c).dataGbps;
cek('1080p60, 5 m, tanpa kebutuhan -> kabel HDMI pasif', pilihTransport(g(1920, 1080, 60), 5, []).saran?.v === 'hdmi');
cek('1080p60, 60 m + kontrol -> HDBaseT 2.0', pilihTransport(g(1920, 1080, 60), 60, ['kontrol']).saran?.v === 'hdbt');
cek('4K60 4:4:4, 60 m + kontrol -> HDBaseT 3.0 (HDBaseT 2.0 tidak cukup bandwidth)', (() => {
  const p = pilihTransport(g(3840, 2160, 60), 60, ['kontrol']);
  return p.saran?.v === 'hdbt3' && !!p.hasil.find(h => h.v === 'hdbt')?.alasan.some(a => a.includes('Gbps'));
})());
cek('4K30 di HDBaseT 2.0 maks 70 m', pilihTransport(g(3840, 2160, 30), 80, ['kontrol']).hasil.find(h => h.v === 'hdbt')?.ok === false && pilihTransport(g(3840, 2160, 30), 70, ['kontrol']).saran?.v === 'hdbt');
cek('4K60, 25 m tanpa kebutuhan -> AOC (pasif hanya 3-5 m)', pilihTransport(g(3840, 2160, 60), 25, []).saran?.v === 'aoc');
cek('1080p60, 400 m -> fiber', pilihTransport(g(1920, 1080, 60), 400, ['kontrol']).saran?.v === 'fiber');
cek('banyak layar -> AV-over-IP 1 GbE; + latensi rendah -> SDVoE', pilihTransport(g(1920, 1080, 60), 40, ['multi']).saran?.v === 'avoip' && pilihTransport(g(1920, 1080, 60), 40, ['multi', 'latensi']).saran?.v === 'sdvoe');
cek('8K60 + banyak layar -> tidak ada yang memenuhi', pilihTransport(g(7680, 4320, 60, 10, '4:2:0'), 30, ['multi']).saran === null);

console.log('\n4. Terpasang di Kalkulator AV');
cek('Akustik: STI + jarak kritis + lembar', /hitungSTI\(/.test(baca(`${K}audio/AudioAkustik.tsx`)) && baca(`${K}audio/AudioAkustik.tsx`).includes("'STI (perkiraan)'"));
cek('Line: beban amplifier + amplifier dari Pustaka', baca(`${K}audio/AudioLine.tsx`).includes('bebanAmplifier(') && baca(`${K}audio/AudioLine.tsx`).includes('jenis="amplifier"'));
cek('Sinyal: panel pemilih transport', baca(`${K}KalkulatorSinyal.tsx`).includes('<PanelTransport'));
cek('Daya: runtime Peukert, akhir umur & target', ['runtimeUPS(', 'kebutuhanBank(', 'KAPASITAS_AKHIR_UMUR', 'bebanUPS('].every(x => baca(`${K}KalkulatorDaya.tsx`).includes(x)));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
