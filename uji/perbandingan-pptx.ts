import Pptx from 'pptxgenjs';
import { barisTeks, bangunPptx } from '../lib/perbandingan/pptx';
import { namaBerkasPdf } from '../lib/perbandingan/inti';
import { CONTOH } from './data/perbandingan-contoh';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); }
}

(async () => {
  console.log('\nEkspor PowerPoint & nama berkas');
  const isi = (await bangunPptx(Pptx, CONTOH).write({ outputType: 'nodebuffer' })) as Buffer;
  const nama = isi.toString('latin1');
  const slide = new Set(nama.match(/ppt\/slides\/slide\d+\.xml/g) ?? []);
  cek('berkas zip PowerPoint sah', isi.subarray(0, 2).toString() === 'PK' && nama.includes('ppt/presentation.xml'));
  cek('slide judul + spesifikasi + ringkasan terbentuk', slide.size >= 3);
  cek('perkiraan baris teks naik untuk teks panjang', barisTeks('a'.repeat(400), 3, 11) > barisTeks('a'.repeat(40), 3, 11));
  cek('nama berkas mengikuti format', namaBerkasPdf(CONTOH.produk, 'pptx').endsWith('.pptx') && namaBerkasPdf(CONTOH.produk, 'png').endsWith('.png') && namaBerkasPdf(CONTOH.produk).endsWith('.pdf'));
  cek('nama berkas sangat panjang tetap berekstensi', namaBerkasPdf(Array.from({ length: 8 }, () => ({ nama: 'X'.repeat(40) })), 'pptx').endsWith('.pptx'));
  console.log(`\n${lulus} lulus, ${gagal} gagal`);
  if (gagal) process.exit(1);
})();
