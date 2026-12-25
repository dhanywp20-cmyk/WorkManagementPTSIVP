import { DORI, hitungKamera, jarakMaksDori, jarakUntukLebar, lebarTangkap, levelDari, vfovDari } from '../lib/av/perangkat/kamera';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean) => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); } };
const dekat = (a: number, b: number, t = 0.01) => Math.abs(a - b) <= t;

console.log('\nKalkulator AV: kamera (FOV & DORI IEC 62676-4)');
cek('HFOV 90° pada 5 m = lebar 10 m', dekat(lebarTangkap(90, 5), 10));
cek('HFOV 60° pada 3 m = 3,464 m', dekat(lebarTangkap(60, 3), 3.464));
cek('jarak agar meja 4 m masuk di HFOV 90° = 2 m', dekat(jarakUntukLebar(90, 4), 2));
cek('DORI baku 25 / 62,5 / 125 / 250 px/m', DORI.map(d => d.ppm).join() === '25,62.5,125,250');
cek('1080p HFOV 90°: identifikasi maks 3,84 m', dekat(jarakMaksDori(90, 1920, 250), 3.84));
cek('VFOV 16:9 dari HFOV 90° = 58,7°', dekat(vfovDari(90, 1920, 1080), 58.72, 0.05));
cek('level DORI dari kerapatan', levelDari(130)?.k === 'rekognisi' && levelDari(24) === null && levelDari(250)?.k === 'identifikasi');
const h = hitungKamera({ resolusi: '1920x1080', hfov: 90, hfovTele: 11.4212, jarak: 8, lebarPerlu: 5 });
cek('zoom optik = tan(wide/2) / tan(tele/2): 90° vs 11,42° = 10×', dekat(h.zoomOptik, 10, 0.01));
cek('kerapatan tele = wide × zoom', !!h.tele && dekat(h.tele.ppm, h.lebar.ppm * 10, 0.1));
cek('lebar perlu 5 m muat di 8 m, jarak minimal 2,5 m', h.muat && dekat(h.jarakMinPas, 2.5, 0.01));
cek('HFOV tele ≥ wide diabaikan', hitungKamera({ resolusi: '1920x1080', hfov: 70, hfovTele: 90, jarak: 3, lebarPerlu: 0 }).tele === null);
cek('isian tidak sah = 0, tanpa NaN', lebarTangkap(0, 5) === 0 && jarakMaksDori(180, 1920, 25) === 0 && hitungKamera({ resolusi: 'x', hfov: 0, hfovTele: 0, jarak: 0, lebarPerlu: 0 }).lebar.ppm === 0);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
