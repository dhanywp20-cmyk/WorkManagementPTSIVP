import { bendaBaru, deteksiTransformasi, labelTransformasi, terapkanTransformasi, type Benda } from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number, tol = 1e-3) => Math.abs(a - b) <= tol;
const kosong = { x0: 0, p: 10, l: 8, t: 3 }, batas = { x: 10, z: 8 };
const kursi: Benda = { ...bendaBaru('kursi', kosong), id: 'k', x: 5, z: 3, rot: 0 };

console.log('\nCtrl+D = Transform Again (seperti Illustrator)');
const geser = deteksiTransformasi([[kursi, { ...kursi, x: 5.6 }]]);
cek('Move: jarak geser terbaca', !!geser && dekat(geser.dx, 0.6) && geser.dz === 0 && geser.dRot === 0);
cek('Move diulang = geser lagi 0,6 m', dekat(terapkanTransformasi({ ...kursi, x: 5.6 }, geser!, batas).x, 6.2));
const putar = deteksiTransformasi([[kursi, { ...kursi, rot: 15 }]]);
cek('Rotate: sudut terbaca & diulang', putar?.dRot === 15 && terapkanTransformasi({ ...kursi, rot: 15 }, putar!, batas).rot === 30);
const skala = deteksiTransformasi([[kursi, { ...kursi, w: kursi.w * 1.5 }]]);
cek('Scale: faktor terbaca & diulang', !!skala && dekat(skala.sx, 1.5) && dekat(terapkanTransformasi({ ...kursi, w: kursi.w * 1.5 }, skala, batas).w, kursi.w * 2.25));
const A = { ...kursi, id: 'a', x: 6, z: 4 }, B = { ...kursi, id: 'b', x: 4, z: 4 };
const R = (b: Benda, d: number): Benda => {
  const r = (d * Math.PI) / 180, vx = b.x - 5, vz = b.z - 4;
  return { ...b, x: 5 + vx * Math.cos(r) + vz * Math.sin(r), z: 4 - vx * Math.sin(r) + vz * Math.cos(r), rot: (b.rot + d + 360) % 360 };
};
const poros = deteksiTransformasi([[A, R(A, 30)], [B, R(B, 30)]]);
cek('Rotate grup: poros bersama terdeteksi (5, 4)', !!poros?.pusat && dekat(poros.pusat[0], 5) && dekat(poros.pusat[1], 4));
const lagi = terapkanTransformasi(R(A, 30), poros!, batas);
cek('Rotate grup diulang mengelilingi poros', dekat(lagi.x, R(A, 60).x) && dekat(lagi.z, R(A, 60).z) && dekat(lagi.rot, 60));
cek('Copy: salinan dengan jarak sama', (() => { const t = deteksiTransformasi([[kursi, { ...kursi, id: 'baru', x: 5.6 }]]); return !!t && dekat(t.dx, 0.6); })());
cek('ubah selain posisi/ukuran (mis. warna) bukan transformasi', deteksiTransformasi([[kursi, { ...kursi, x: 6, warna: '#ff0000' }]]) === null);
cek('tanpa perubahan = null', deteksiTransformasi([[kursi, { ...kursi }]]) === null);
cek('geser tak seragam tanpa putar = null', deteksiTransformasi([[A, { ...A, x: 7 }], [B, { ...B, x: 4.5 }]]) === null);
cek('label mudah dibaca', labelTransformasi({ ...geser!, salin: true }).startsWith('salin + geser X 0,6 m'));
cek('hasil dijepit di dalam ruang', terapkanTransformasi({ ...kursi, x: 9.9 }, geser!, batas).x === 10);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
