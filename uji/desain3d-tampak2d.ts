import {
  bendaBaru, gantiRasioLayar, gantiRasioProyektor, ke2D, lebarGambarDi, magnetUkur, MAGNET_UKUR, rasioGambarProyektor, sinarProyektor, tampak2D, terapkanUkuran,
  titikPentingUkur, type Benda, type RasioLayar, type RasioProyektor, type Ruang,
} from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number, tol = 0.002) => Math.abs(a - b) <= tol;
const ruang: Ruang = { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null };
const kosong = { x0: 0, p: 8, l: 6, t: 3 };

console.log('\n1. Layar proyektor ganti rasio = sama dengan Panasonic TDC (PT-MZ882 WUXGA, 5 m)');
{
  // angka dari docs.connect.panasonic.com/projector/calculator/tdc (v2.79), jarak 5 m
  const TDC: Record<string, [number, number]> = { '16:10': [3.084, 1.928], '16:9': [3.084, 1.735], '21:9': [3.084, 1.301], '4:3': [2.570, 1.927] };
  let l = terapkanUkuran({ ...bendaBaru('layar', kosong), rasio: '16:10', diag: 143.19 } as Benda);
  cek('layar awal 16:10 = 3,084 m', dekat(l.w, 3.084), String(l.w));
  for (const r of ['16:9', '21:9', '4:3', '16:10'] as RasioLayar[]) {
    const g = gantiRasioLayar(l, r, '16:10');
    l = terapkanUkuran({ ...l, rasio: g.rasio, diag: g.diag });
    const [w, h] = TDC[r];
    cek(`${r}: ${l.w.toFixed(3)} × ${l.h.toFixed(3)} = TDC ${w} × ${h}`, dekat(l.w, w, 0.004) && dekat(l.h, h, 0.006));
  }
  const tanpa = terapkanUkuran({ ...bendaBaru('layar', kosong), rasio: '16:10', diag: 120 } as Benda), g = gantiRasioLayar(tanpa, '16:9', null);
  cek('tanpa proyektor: lebar tetap, tinggi berubah', dekat(terapkanUkuran({ ...tanpa, rasio: g.rasio, diag: g.diag }).w, tanpa.w, 0.0005));
}

console.log('\n2. Proyektor ganti rasio tetap mengikuti panel (= TDC, tidak diubah)');
{
  const p = { ...bendaBaru('proyektor', kosong), resolusiProyektor: 'WUXGA', rasioProyektor: '16:10', throwRatio: 1.62, trMin: 1.62, trMax: 1.62 } as Benda;
  const ukuran = (b: Benda) => { const w = lebarGambarDi(b, 5); return [w, w * rasioGambarProyektor(b)]; };
  const [w0] = ukuran(p);
  for (const r of ['16:9', '21:9'] as RasioProyektor[]) cek(`16:10 -> ${r}: lebar tetap`, dekat(ukuran({ ...p, ...gantiRasioProyektor(p, r) } as Benda)[0], w0, 1e-6));
  const [w43, h43] = ukuran({ ...p, ...gantiRasioProyektor(p, '4:3') } as Benda);
  cek('16:10 -> 4:3: tinggi tetap, lebar 83,3%', dekat(h43, w0 * 10 / 16, 1e-6) && dekat(w43 / w0, 0.8333, 1e-3));
}

console.log('\n3. Penggaris menempel ke pojok gambar proyektor (ukuran = kalkulator)');
{
  const layar = terapkanUkuran({ ...bendaBaru('layar', kosong), x: 4, z: 0.05, rot: 0, elev: 0.8 } as Benda);
  const p = { ...bendaBaru('proyektor', kosong), x: 4, z: 4, elev: 2.4, rot: 180, tilt: 0, throwRatio: 1.5, trMin: 1.5, trMax: 1.5, koreksiJarak: 0.05 } as Benda;
  const semua = [layar, p], s = sinarProyektor(p, semua, ruang), titik = titikPentingUkur(semua, ruang);
  const [a, b] = [s.sudut[0], s.sudut[1]];
  const klikA = magnetUkur([a[0] + 0.06, a[1] - 0.05, a[2]], titik)!, klikB = magnetUkur([b[0] - 0.08, b[1] + 0.04, b[2]], titik)!;
  const lebar = Math.hypot(klikB[0] - klikA[0], klikB[1] - klikA[1], klikB[2] - klikA[2]);
  cek('klik meleset ±8 cm tetap menempel ke pojok', !!klikA && !!klikB);
  cek(`lebar penggaris ${lebar.toFixed(4)} = (L + b) / TR ${lebarGambarDi(p, s.jarak).toFixed(4)}`, dekat(lebar, lebarGambarDi(p, s.jarak), 0.0005));
  cek('di luar radius tidak menempel', magnetUkur([a[0] + MAGNET_UKUR * 2, a[1], a[2]], titik) === null);
}

console.log('\n4. Mode 2D: proyeksi tampak & garis ukur');
{
  cek('atas: x -> u, z -> v', JSON.stringify(ke2D('atas', [1, 2, 3])) === JSON.stringify([1000, 3000]));
  cek('depan: tinggi ke atas (v negatif)', JSON.stringify(ke2D('depan', [1, 2, 3])) === JSON.stringify([1000, -2000]));
  const p = { ...bendaBaru('proyektor', kosong), x: 2, z: 3, elev: 2.5, rot: 180 } as Benda;
  const t = tampak2D('atas', ruang, [p]);
  cek('ruangan 8000 × 6000 diukur', t.ukur.some(u => dekat(u.nilai, 8000, 0.5)) && t.ukur.some(u => dekat(u.nilai, 6000, 0.5)));
  cek('sinar proyektor tergambar', t.sinar.length === 1 && t.sinar[0].poligon.length >= 3);
  const kiri = Math.min(...t.bentuk[0].poligon.map(q => q[0]));
  cek('jarak proyektor ke dinding kiri', t.ukur.some(u => dekat(u.nilai, kiri, 0.5)));
  const s = tampak2D('kiri', ruang, [p]);
  cek('samping: jarak ke plafon & lantai', s.ukur.some(u => dekat(u.nilai, 2500, 0.5)) && s.ukur.some(u => dekat(u.nilai, 3000 - 2500 - p.h * 1000, 0.5)));
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
