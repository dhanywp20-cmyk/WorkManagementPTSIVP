import { readFileSync } from 'node:fs';
import { susunPanggung, VB_W, VB_W_KOMPAK } from '../app/(portal)/tools-team/_components/led/panggung/geometri';
import { svgPanggung } from '../app/(portal)/tools-team/_components/led/panggung/svg-panggung';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const kasus = [
  { nama: '1 layar 4,16 × 2,24 m', layar: [{ nama: 'Screen 1', lebar: 4.16, tinggi: 2.24, kolom: 13, baris: 14 }], ruang: { lebar: 6, tinggi: 3.24, elevasi: 0.9 } },
  { nama: '2 layar', layar: [{ nama: 'A', lebar: 3, tinggi: 2, kolom: 6, baris: 4 }, { nama: 'B', lebar: 2, tinggi: 1.5, kolom: 4, baris: 3 }], ruang: { lebar: 8, tinggi: 4, elevasi: 0.3 } },
  { nama: 'layar lebar 12 × 4 m', layar: [{ nama: 'X', lebar: 12, tinggi: 4, kolom: 24, baris: 8 }], ruang: { lebar: 5, tinggi: 2, elevasi: 0 } },
];
const opsi = { penggaris: true, satuan: 'm', konten: 'contoh', orang: true } as const;
const LEBAR_HP = 340;

console.log('\n1. Gambar layar lebar & ekspor tidak berubah');
const biasa = susunPanggung(kasus[0].layar, kasus[0].ruang as never);
cek('viewBox tetap 1000 & tanpa pembesaran huruf', biasa.vbW === VB_W && biasa.huruf === 1 && !biasa.kompak);
cek('garis tinggi tetap 46 dari kanan dinding', Math.abs(biasa.xTinggi - (biasa.kananDinding + 46)) < 1e-9);
cek('svg ekspor tetap viewBox 1000', svgPanggung(biasa, opsi, '186 inci', false).startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 '));

console.log('\n2. Mode HP: gambar pas selebar layar, teks tetap terbaca');
for (const k of kasus) {
  const p = susunPanggung(k.layar, k.ruang as never, true);
  const svg = svgPanggung(p, opsi, '186 inci', k.layar.length > 1);
  const skala = LEBAR_HP / p.vbW;
  const ukuran = [...svg.matchAll(/font-size="([\d.]+)"/g)].map(m => Number(m[1]));
  const xs = [...svg.matchAll(/<line x1="(-?[\d.]+)" y1="[\d.-]+" x2="(-?[\d.]+)"/g)].flatMap(m => [Number(m[1]), Number(m[2])]);
  cek(`${k.nama}: viewBox ${VB_W_KOMPAK}`, p.vbW === VB_W_KOMPAK && svg.includes(`viewBox="0 0 ${VB_W_KOMPAK} `));
  cek(`${k.nama}: semua teks ≥ 10 px di layar ${LEBAR_HP} px`, Math.min(...ukuran) * skala >= 10, String(Math.min(...ukuran) * skala));
  cek(`${k.nama}: tidak ada garis keluar dari gambar`, Math.min(...xs) >= 0 && Math.max(...xs) <= p.vbW, `${Math.min(...xs)}..${Math.max(...xs)}`);
  cek(`${k.nama}: keterangan orang tidak terpotong di kiri`, Number(/x="([\d.]+)" y="[\d.]+" text-anchor="middle" font-size="[\d.]+" fill="#64748b"/.exec(svg)?.[1]) >= 56);
  cek(`${k.nama}: label tinggi dinding tidak menimpa orang`, p.dinding.x - 16 - 9 * p.huruf >= p.orang.x + 25 * (p.s * 1.7 / 170) - 1);
}

console.log('\n3. Terpasang di layar');
const panggung = readFileSync('app/(portal)/tools-team/_components/led/panggung/PanggungLED.tsx', 'utf8');
cek('mode HP aktif saat lebar kartu < 640 px (ResizeObserver)', /LEBAR_KOMPAK = 640/.test(panggung) && /new ResizeObserver/.test(panggung) && /susunPanggung\(layar, ruang, kompak\)/.test(panggung));
cek('di HP tidak ada min-width 640 / geser samping', /kompak \? 'mt-2' : 'min-w-\[640px\]'/.test(panggung) && /kompak \? '' : 'overflow-x-auto'/.test(panggung));
cek('di HP tombol ± kolom/baris pindah ke bawah gambar', /\{kompak && kontrol && <div/.test(panggung));
const css = bacaGaya();
cek('input tanggal tidak menembus kolom (min-width 0)', /input:is\(\[type='date'\][^{]*\{\s*min-width: 0;\s*max-width: 100%;/.test(css));
cek('iOS: tampilan bawaan input tanggal dilepas & rata kiri', /@supports \(-webkit-touch-callout: none\)[\s\S]*appearance: none;[\s\S]*::-webkit-date-and-time-value \{\s*min-height: 1\.5em;\s*text-align: left;/.test(css));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
