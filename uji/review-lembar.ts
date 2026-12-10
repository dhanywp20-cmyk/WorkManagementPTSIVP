import { lembarReview, teksNilai } from '../lib/review/lembar-review';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

console.log('\nLembar cetak Review / BAST');
const bast = lembarReview({ project_name: 'Ruang Rapat A', review_category: 'BAST', assign_name: 'Budi', sales_name: 'Sari', grade_training_customer: 5, grade_product_knowledge_bast: 4, product_bast: 'Display 86"' });
cek('BAST berjudul Berita Acara Serah Terima', bast.judul.includes('Berita Acara Serah Terima'));
cek('BAST punya 3 kolom tanda tangan (PTS, customer, sales)', bast.tandaTangan?.length === 3 && bast.tandaTangan[0].nama === 'Budi' && bast.tandaTangan[2].nama === 'Sari');
const tabelBast = bast.seksi.find(s => s.jenis === 'tabel');
cek('BAST menilai 2 aspek', tabelBast?.jenis === 'tabel' && tabelBast.isi.length === 2);
const demo = lembarReview({ project_name: 'Demo X', review_category: 'Demo Product', grade_product_knowledge: 3 });
cek('Demo: 1 aspek & 2 tanda tangan', demo.tandaTangan?.length === 2 && demo.seksi.some(s => s.jenis === 'tabel' && s.isi.length === 1));
cek('nilai kosong ditulis Belum dinilai', teksNilai(undefined) === 'Belum dinilai');
cek('nilai 4 = 4 bintang Sangat Baik', teksNilai(4).startsWith('★★★★☆') && teksNilai(4).includes('Sangat Baik'));
cek('tanggal rusak tidak memunculkan Invalid Date', !JSON.stringify(lembarReview({ project_name: 'P', review_category: 'BAST', created_at: 'x' })).includes('Invalid'));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
