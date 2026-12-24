import { readFileSync } from 'node:fs';
import { KOLOM_LOGIN, LOGIN_BAWAAN } from '../lib/merek/kolom-login';
import { merek, tanamPengaturanAwal } from '../lib/merek/inti';
import { SIDIK_TEKS_USANG } from '../lib/merek/teks-usang-daftar';
import { buangTeksUsang, KUNCI_VERSI_TEKS, sidikTeks, VERSI_TEKS } from '../lib/merek/teks-usang';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${info ? `\n        ${info}` : ''}`); } };
const tanam = (isi: object) => { tanamPengaturanAwal([{ key: 'merek', value: JSON.stringify(isi) }]); return merek(); };

const lama = { judulKartuLogin: 'Selamat datang', tombolLogin: 'Masuk ke Portal' };
cek('teks bawaan lama yang tersimpan diganti teks bawaan sekarang', tanam(lama).judulKartuLogin === LOGIN_BAWAAN.judulKartuLogin && merek().tombolLogin === LOGIN_BAWAAN.tombolLogin);
cek('teks yang ditulis sendiri oleh admin tetap dipakai', tanam({ judulBesarLogin: 'Judul milik kantor' }).judulBesarLogin === 'Judul milik kantor');
cek('sesudah disimpan ulang, admin boleh memakai teks yang sama dengan bawaan lama', tanam({ ...lama, [KUNCI_VERSI_TEKS]: VERSI_TEKS }).judulKartuLogin === lama.judulKartuLogin);
cek('pengaturan selain teks tidak tersentuh', JSON.stringify(buangTeksUsang({ warnaUtama: '#123456', namaPortal: 'Selamat datang' })) === JSON.stringify({ warnaUtama: '#123456', namaPortal: 'Selamat datang' }));
cek('tidak ada teks bawaan sekarang yang dianggap usang', KOLOM_LOGIN.every(k => !SIDIK_TEKS_USANG[k.kunci]?.includes(sidikTeks(k.bawaan))));
cek('penyimpanan menandai versi teks', /\[KUNCI_VERSI_TEKS\]: VERSI_TEKS/.test(readFileSync('lib/merek/inti.ts', 'utf8')));
const obrolan = /\b(kamu|nggak|bareng|beres|cuma|gampang|yuk|ayo|pindah-pindah)\b|—/i;
const bergaya = KOLOM_LOGIN.filter(k => obrolan.test(k.bawaan) || obrolan.test(k.label)).map(k => k.kunci);
cek('teks login berbahasa baku', bergaya.length === 0, bergaya.join(', '));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
