import { readFileSync } from 'node:fs';
import { cariMerekPemilik, netralkan } from '../scripts/master/netral.mjs';
import { TEMA_EDISI } from '../lib/merek/tema-edisi';
import { LOGIN_STUDIO, MEREK_STUDIO, LABEL_LOGIN_STUDIO, KELOMPOK_LOGIN_STUDIO } from '../lib/merek/studio';
import { KELOMPOK_LOGIN, KOLOM_LOGIN } from '../lib/merek/kolom-login';
import { MEREK_BAWAAN } from '../lib/merek/bawaan';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${info ? `\n        ${info}` : ''}`); } };
const baca = (f: string) => readFileSync(f, 'utf8');

console.log('\nSaklar template: master = utama, paket jual = Studio');
cek('platform master memakai template utama', TEMA_EDISI === 'utama');
const edisiPaket = netralkan('lib/merek/tema-edisi.ts', baca('lib/merek/tema-edisi.ts'));
cek('pembuat paket mengganti saklar ke studio', /export const TEMA_EDISI = 'studio' as/.test(edisiPaket));
cek('pratinjau lokal lewat NEXT_PUBLIC_PRATINJAU_STUDIO', /NEXT_PUBLIC_PRATINJAU_STUDIO === '1'/.test(baca('lib/merek/tema-edisi.ts')));

console.log('\nBawaan Studio cocok dengan kolom Pengaturan Merek');
const kunciLogin = new Set(KOLOM_LOGIN.map(k => k.kunci as string));
const asing = Object.keys(LOGIN_STUDIO).filter(k => !kunciLogin.has(k));
cek('setiap bawaan login Studio memakai kolom yang ada', asing.length === 0, asing.join(', '));
cek('bawaan login Studio tidak ada yang kosong', Object.values(LOGIN_STUDIO).every(v => typeof v === 'string' && v.length > 0));
cek('label & judul kelompok Studio merujuk kolom / kelompok yang ada', Object.keys(LABEL_LOGIN_STUDIO).every(k => kunciLogin.has(k))
  && Object.keys(KELOMPOK_LOGIN_STUDIO).every(id => KELOMPOK_LOGIN.some(k => k.id === id)));
const asingMerek = Object.keys(MEREK_STUDIO).filter(k => !(k in MEREK_BAWAAN));
cek('setiap bawaan merek Studio memakai kunci merek yang ada', asingMerek.length === 0, asingMerek.join(', '));
cek('warna & gaya Studio berbeda dari master', MEREK_STUDIO.warnaTema !== MEREK_BAWAAN.warnaTema && MEREK_STUDIO.warnaUtama !== MEREK_BAWAAN.warnaUtama
  && LOGIN_STUDIO.warnaTombolLogin !== MEREK_BAWAAN.warnaTombolLogin && LOGIN_STUDIO.gambarGedungLogin === '-');

console.log('\nTemplate tersambung');
const tata = baca('app/layout.tsx');
cek('layout memuat CSS Studio & menandai <html>', tata.includes("import './gaya/login/login-studio.css';") && tata.includes("import './gaya/tema/studio.css';") && /STUDIO \? `tema-studio/.test(tata));
const kerangka = baca('app/(portal)/_kerangka/KerangkaPortal.tsx');
cek('kerangka dashboard punya susunan Studio sendiri', /if \(STUDIO\) \{/.test(kerangka) && kerangka.includes('kerangka-studio') && kerangka.includes('<MerekSidebarStudio'));
cek('layar masuk memilih template Studio', /STUDIO \? <LayarMasukStudio/.test(baca('app/(portal)/_kerangka/LayarMasuk.tsx')));
cek('Pengaturan Merek punya bagian Terang & Gelap untuk Studio', /\{STUDIO && <BagianTampilanStudio/.test(baca('app/(portal)/dashboard/_components/merek/MerekSettingInline.tsx')));

console.log('\nCSS Studio tidak bocor ke platform utama');
const pecahKoma = (s: string) => {
  const hasil: string[] = []; let dalam = 0, awal = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') dalam++; else if (s[i] === ')') dalam--;
    else if (s[i] === ',' && dalam === 0) { hasil.push(s.slice(awal, i)); awal = i + 1; }
  }
  return [...hasil, s.slice(awal)].map(x => x.trim()).filter(Boolean);
};
const pemilih = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
  .replace(/@(media|container)[^{]*\{/g, '')
  .split('}').map(b => b.split('{')[0].trim()).filter(Boolean)
  .flatMap(pecahKoma);
const bocorDasbor = pemilih(baca('app/gaya/tema/studio.css')).filter(s => !/html\.tema-studio:not\(#studio\)|^\.studio-/.test(s));
cek('setiap aturan tema-studio.css diawali html.tema-studio / .studio-', bocorDasbor.length === 0, bocorDasbor.slice(0, 5).join(' | '));
const bocorLogin = pemilih(baca('app/gaya/login/login-studio.css')).filter(s => !/\.skala-asli\.(ls|lm-huruf-geist)|html\.tema-studio/.test(s));
cek('setiap aturan login-studio.css terbatas pada .ls / tema-studio', bocorLogin.length === 0, bocorLogin.slice(0, 5).join(' | '));

console.log('\nBerkas Studio bersih dari merek pemilik setelah dinetralkan');
const berkas = ['lib/merek/studio.ts', 'lib/merek/tema-edisi.ts', 'app/gaya/tema/studio.css', 'app/gaya/login/login-studio.css',
  'app/(portal)/_kerangka/KerangkaStudio.tsx', 'app/(portal)/_kerangka/login/LayarMasukStudio.tsx', 'components/sistem/huruf-studio.ts'];
const sisa = berkas.flatMap(f => cariMerekPemilik(netralkan(f, baca(f))).map(t => `${f}: ${t}`));
cek('tidak ada merek pemilik di berkas Studio', sisa.length === 0, sisa.join('\n        '));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
