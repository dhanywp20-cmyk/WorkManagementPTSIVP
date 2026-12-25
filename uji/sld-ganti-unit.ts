import { bersihkanDok, dokBaru, kabelBaru, perangkatBaru } from '../lib/sld/dok';
import { FOTO_PRODUK } from '../lib/sld/katalog/foto-produk';
import { daftarPengganti, gantiUnit, perangkatPengganti, templatSama, timCocok } from '../lib/sld/ganti-unit';
import { cariTemplat } from '../lib/sld/katalog/inti';
import { urlFotoTim, type ItemTim } from '../lib/sld/katalog/tim';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

console.log('\nGanti unit perangkat SLD');
const lama = {
  ...perangkatBaru('speaker', 100, 80), id: 'p1', no: '7', nama: 'Column\nSpeaker L', peran: 'Speaker kiri', ket: 'Ditulis sendiri', qty: 2, satuan: 'pcs',
  model: 'Merek lama X1', kategori: 'Speaker', gambar: 'data:image/jpeg;base64,AAAA', labelDi: 'kanan' as const, huruf: 1.2, grup: 'g1', subGambar: 'teks kartu',
};
const pusat = (p: { x: number; y: number; w: number; h: number }) => [p.x + p.w / 2, p.y + p.h / 2];
const baru = gantiUnit(lama, perangkatPengganti({ k: 'speaker-plafon' }));
const t = cariTemplat('speaker-plafon');
cek('id, No. BOM, peran, qty, satuan, label & kelompok tetap', baru.id === 'p1' && baru.no === '7' && baru.peran === 'Speaker kiri' && baru.qty === 2 && baru.satuan === 'pcs'
  && baru.labelDi === 'kanan' && baru.huruf === 1.2 && baru.grup === 'g1');
cek('nama, keterangan, kategori, ikon & port ikut perangkat baru', baru.nama === t.nama && baru.ket === (t.ket ?? '') && baru.kategori === t.kategori && baru.ikon === t.ikon
  && baru.port.join() === t.port.join());
cek('model & teks kartu lama dikosongkan', baru.model === '' && baru.subGambar === '');
cek('foto lokal dibuang, foto bawaan baru dipakai', baru.gambar === undefined && baru.foto === FOTO_PRODUK[t.foto!].src && baru.rasio === FOTO_PRODUK[t.foto!].rasio);
cek('pusat tetap di tempat yang sama (±0,25 mm)', pusat(baru).every((v, i) => Math.abs(v - pusat(lama)[i]) <= 0.25), JSON.stringify([pusat(lama), pusat(baru)]));
cek('patch menimpa foto lokal saat digabung ke objek lama', ({ ...lama, ...baru }).gambar === undefined);

const tetap = gantiUnit(lama, perangkatPengganti({ k: 'speaker-pa' }), true);
cek('opsi tetap pakai nama & keterangan lama', tetap.nama === lama.nama && tetap.ket === lama.ket && tetap.ikon === cariTemplat('speaker-pa').ikon);

const putar = gantiUnit({ ...lama, putar: 90 }, perangkatPengganti({ k: 'amplifier' }));
const amp = perangkatPengganti({ k: 'amplifier' });
cek('perangkat diputar 90° → lebar & tinggi baru ikut ditukar', putar.w === amp.h && putar.h === amp.w && putar.putar === 90);

const tim: ItemTim = { id: 'it1', versi: 3, adaFoto: true, rasio: 0.5, oleh: 'x', bolehUbah: true, nama: 'Column Speaker', kategori: 'Speaker', kelompok: 'audio',
  ikon: 'speaker', model: 'Merek Y CS-10', port: ['Speaker in'], ket: 'Kolom 10"', lebar: 20 };
const dariTim = gantiUnit(lama, perangkatPengganti({ tim }));
cek('ganti dari katalog tim: model, foto tim & lebar ikut item', dariTim.model === 'Merek Y CS-10' && dariTim.foto === urlFotoTim('it1', 3) && dariTim.w === 20 && dariTim.id === 'p1');
cek('cari katalog tim', timCocok([tim], 'cs-10').length === 1 && timCocok([tim], 'kamera').length === 0 && timCocok([tim], '').length === 1);

const urut = daftarPengganti({ ...lama, gambar: undefined }, '');
cek('daftar pengganti: kelompok sejenis (audio) di depan', urut[0].kelompok === 'audio' && urut.findIndex(x => x.kelompok !== 'audio') > 5);
cek('daftar pengganti bisa dicari', daftarPengganti(lama, 'proyektor').every(x => /proyektor/i.test(`${x.nama} ${x.kategori} ${(x.saran ?? []).join(' ')}`))
  && daftarPengganti(lama, 'proyektor').length > 0);
const kini = perangkatBaru('speaker-plafon', 0, 0);
cek('jenis yang sedang dipakai ditandai', templatSama(cariTemplat('speaker-plafon'), kini) && !templatSama(cariTemplat('speaker'), kini)
  && !templatSama(cariTemplat('speaker-plafon'), { ...kini, gambar: 'data:x' }));

const d = { ...dokBaru(), perangkat: [lama, { ...perangkatBaru('amplifier', 200, 80), id: 'p2' }], kabel: [{ ...kabelBaru('p2', 'p1'), id: 'k1' }] };
const d2 = { ...d, perangkat: d.perangkat.map(p => (p.id === 'p1' ? { ...p, ...gantiUnit(p, perangkatPengganti({ k: 'speaker-plafon' })) } : p)) };
const muat = bersihkanDok(JSON.parse(JSON.stringify(d2)));
cek('kabel tetap tersambung & lolos simpan-muat', !!muat && muat.kabel.length === 1 && muat.kabel[0].ke.p === 'p1' && muat.perangkat.find(p => p.id === 'p1')?.ikon === t.ikon);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
