import { itemBaru, snGanda } from '../lib/checklist/barang';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean) => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); } };

console.log('\nChecklist Barang: SN ganda antar barang');
const a = itemBaru({ nama: 'Proyektor', sn: 'SN001\nSN002' });
const b = itemBaru({ nama: 'Lensa', sn: 'sn002, SN003' });
const c = itemBaru({ nama: 'Bracket', sn: 'SN003\nSN004' });
const g = itemBaru({ nama: 'Kelompok', grup: true, sn: 'SN001' });
const d = itemBaru({ nama: '', sn: 'SN004' });
const hasil = snGanda([a, b, c, g, d]);
cek('SN unik tidak dilaporkan', !hasil.get(a.id)?.some(x => x.sn === 'SN001'));
cek('beda huruf besar / kecil tetap terdeteksi', hasil.get(a.id)?.[0]?.sn === 'SN002' && hasil.get(a.id)?.[0]?.lain.join() === 'Lensa');
cek('satu barang bisa punya beberapa SN ganda', hasil.get(b.id)?.length === 2 && hasil.get(b.id)!.map(x => x.lain[0]).join() === 'Proyektor,Bracket');
cek('baris kelompok diabaikan', !hasil.has(g.id));
cek('barang tanpa nama ditulis "tanpa nama"', hasil.get(c.id)?.find(x => x.sn === 'SN004')?.lain.join() === 'tanpa nama');
cek('SN ganda di dalam satu barang tidak dihitung ganda', !snGanda([itemBaru({ nama: 'X', sn: 'A1\nA1\na1' })]).size);
cek('tanpa SN = kosong', snGanda([itemBaru({ nama: 'Y' })]).size === 0);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
