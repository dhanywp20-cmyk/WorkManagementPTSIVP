import { readdirSync, readFileSync, statSync } from 'fs';
import path from 'path';
import { NextRequest } from 'next/server';
import { buatNonce, KEPALA_NONCE, susunCsp } from '../lib/keamanan/csp';
import { atributNonce } from '../lib/keamanan/nonce-klien';
import { htmlLembar } from '../lib/dokumen/lembar-cetak';
import { GEDUNG_KECIL, LOGO_RINGAN } from '../lib/merek/gambar';
import { MEREK_BAWAAN } from '../lib/merek/bawaan';
import { merek, tanamPengaturanAwal } from '../lib/merek/inti';
import { htmlCetakTampak2D } from '../app/(portal)/tools-team/_components/desain3d/ekspor/svg-tampak-2d';
import { proxy } from '../proxy';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (f: string) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const urai = (csp: string) => new Map(csp.split('; ').map(b => [b.split(' ')[0], b.split(' ').slice(1)] as const));
const minta = (jalur: string, kepala: Record<string, string> = {}) => proxy(new NextRequest(`https://contoh.test${jalur}`, { headers: kepala }));

async function main() {
  console.log('\n1. Isi Content-Security-Policy');
  const a = urai(susunCsp('abc', { database: ['https://x.supabase.co', undefined, 'bukan alamat', 'https://y.supabase.co/rest'] }));
  const skrip = a.get('script-src') ?? [];
  cek('skrip hanya jalan dengan kode sekali pakai', skrip.includes("'nonce-abc'") && skrip.includes("'strict-dynamic'"));
  cek('skrip sisipan bebas & eval ditolak', !skrip.includes("'unsafe-inline'") && !skrip.includes("'unsafe-eval'"));
  cek('tidak ada alamat luar yang boleh mengirim skrip', !skrip.some(x => /https?:|\*|data:|blob:/.test(x)));
  cek('atribut onclick / onerror ditolak', a.get('script-src-attr')?.join() === "'none'");
  cek('bawaan tertutup ke situs sendiri', a.get('default-src')?.join() === "'self'" && a.get('object-src')?.join() === "'none'");
  cek('base, form & bingkai terkunci ke situs sendiri', ['base-uri', 'form-action', 'frame-ancestors'].every(k => a.get(k)?.join() === "'self'"));
  const sambung = a.get('connect-src') ?? [];
  cek('sambungan data hanya ke dua database (https & wss)', ['https://x.supabase.co', 'wss://x.supabase.co', 'https://y.supabase.co', 'wss://y.supabase.co'].every(x => sambung.includes(x))
    && !sambung.some(x => x === 'https:' || x === '*' || x.includes('bukan')));
  cek('eval hanya di mode pengembangan', susunCsp('abc', { pengembangan: true }).includes("'unsafe-eval'"));
  const banyak = new Set(Array.from({ length: 200 }, buatNonce));
  cek('kode acak >= 128 bit & tidak berulang', banyak.size === 200 && [...banyak].every(n => atob(n).length >= 16));

  console.log('\n2. proxy.ts menjalankan aturan itu');
  const masuk = await minta('/', { [KEPALA_NONCE]: 'titipan-penyerang' });
  const csp = masuk.headers.get('content-security-policy') ?? '';
  const kode = /'nonce-([^']+)'/.exec(csp)?.[1] ?? '';
  cek('halaman login langsung dijawab dengan CSP ketat', masuk.status === 200 && kode.length > 20 && !/script-src[^;]*unsafe-inline/.test(csp));
  cek('kode acak buatan server, bukan titipan pengunjung', masuk.headers.get(`x-middleware-request-${KEPALA_NONCE}`) === kode);
  cek('setiap permintaan mendapat kode baru', (await minta('/')).headers.get('content-security-policy') !== csp);
  const berSesi = await minta('/', { cookie: 'ivp_session=x' });
  cek('/ dengan sesi dialihkan server ke dashboard', berSesi.status === 307 && berSesi.headers.get('location') === 'https://contoh.test/dashboard');
  cek('/.well-known/ yang tidak ada dijawab 404', (await minta('/.well-known/ai-catalog.json')).status === 404);
  const tanpa = await minta('/ticketing?open=1');
  cek('menu tanpa sesi tetap ke login', tanpa.status === 307 && /\/dashboard\?lanjut=%2Fticketing/.test(tanpa.headers.get('location') ?? ''));
  cek('API tanpa sesi tetap 401', (await minta('/api/tools-team/led')).status === 401);

  type Aturan = { source: string; headers: { key: string; value: string }[] };
  const aturan = await ((await import('../next.config.js')).default as { headers: () => Promise<Aturan[]> }).headers();
  const berCsp = aturan.filter(x => x.headers.some(h => h.key === 'Content-Security-Policy')).map(x => x.source);
  const semua = aturan.find(x => x.source === '/(.*)')?.headers.map(h => h.key) ?? [];
  cek('halaman hanya menerima CSP ketat dari proxy, tidak tertimpa CSP dasar next.config', berCsp.length === 3 && !berCsp.includes('/(.*)'));
  cek('kepala keamanan lain tetap di semua alamat', ['X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Strict-Transport-Security', 'Cross-Origin-Opener-Policy'].every(k => semua.includes(k)));

  console.log('\n3. Dokumen cetak tidak bergantung pada skrip sisipan');
  const lembar = htmlLembar({ judul: 'U', subjudul: 'S', kepala: [], seksi: [] });
  cek('di luar peramban tidak ada kode acak palsu', atributNonce() === '' && lembar.includes('<script>'));
  const g = globalThis as { document?: unknown };
  g.document = { querySelector: () => ({ nonce: 'k0de+/=' }) };
  cek('skrip penyesuai halaman membawa kode acak halaman pembuka', htmlLembar({ judul: 'U', subjudul: 'S', kepala: [], seksi: [] }).includes('<script nonce="k0de+/=">'));
  g.document = { querySelector: () => ({ nonce: '"><img src=x>' }) };
  cek('kode acak yang aneh dibuang', atributNonce() === '');
  delete g.document;
  cek('cetak tampak 2D tanpa skrip; perintah cetak dari halaman pembuka', !/<script/.test(htmlCetakTampak2D([], 'Uji', {} as never))
    && /w\.document\.close\(\);\n\s*setTimeout\(\(\) => w\.print\(\), 300\);/.test(baca('app/(portal)/tools-team/_components/desain3d/panel/Tampak2D.tsx')));
  const berkas = (d: string): string[] => readdirSync(d).flatMap(n => { const f = path.join(d, n); return statSync(f).isDirectory() ? berkas(f) : /\.tsx?$/.test(n) ? [f] : []; });
  const nakal = ['app', 'components', 'lib'].flatMap(berkas).filter(f => /<script>|\son(?:error|click|load)="/.test(baca(f)));
  cek(`tidak ada skrip sisipan / onclick="" tersisa di kode (${nakal.join(', ')})`, nakal.length === 0);

  console.log('\n4. Halaman login digambar server');
  const tata = baca('app/layout.tsx'), portal = baca('app/(portal)/layout.tsx'), gerbang = baca('app/(portal)/_kerangka/GerbangPortal.tsx'), kait = baca('app/(portal)/_kerangka/useKerangkaPortal.ts');
  cek('skrip tema awal membawa kode acak', /<script nonce=\{nonce\}/.test(tata));
  cek('server menentukan ada tidaknya cookie sesi', /cookies\(\)\)\.get\('ivp_session'\)/.test(portal) && /<GerbangPortal adaSesi=\{adaSesi\}>/.test(portal));
  cek('tanpa cookie: langsung login, tidak bertanya sesi ke server', /if \(!adaSesi\) \{ if \(parsed\) clearSession\(\); return; \}\n\s*if \(!parsed\) parsed = await verifySessionFromCookie/.test(kait) && /useState\(adaSesi\)/.test(kait));
  cek('kode dashboard tidak ikut terunduh bersama login', !/^import (?!type)[^\n]*KerangkaPortal'/m.test(gerbang.replace(/^import \{ useKerangkaPortal[^\n]*$/m, '')) && /import\('\.\/KerangkaPortal'\)/.test(gerbang));
  tanamPengaturanAwal([{ key: 'merek', value: JSON.stringify({ namaPlatform: 'Merek Uji', warnaUtama: 5, asing: 'x' }) }]);
  cek('merek dari server langsung terpakai, isi aneh diabaikan', merek().namaPlatform === 'Merek Uji' && merek().warnaUtama === MEREK_BAWAAN.warnaUtama && !('asing' in merek()));
  tanamPengaturanAwal([{ key: 'merek', value: '{rusak' }]);
  cek('pengaturan rusak kembali ke bawaan, tidak menggagalkan halaman', merek().namaPlatform === MEREK_BAWAAN.namaPlatform);
  const ukuran = (url: string) => statSync(`public${url}`).size / 1024;
  cek('gambar ringan memang ringan', Object.values(LOGO_RINGAN).every(u => ukuran(u) < 12) && Object.values(GEDUNG_KECIL).every(u => ukuran(u) < 60) && ukuran('/login/gedung.webp') < 110);

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
