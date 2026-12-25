import { readFileSync } from 'node:fs';
import { berkasMasuk, batasiMenuPaket, bersihkanSql, buangKunciPemilik, buangMenuPemilik, cariRahasia, gabungSkema, jagaSemuaJalur, nyalakanLisensi, rapikanPaket } from '../scripts/master/inti.mjs';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

console.log('\nIsi paket');
cek('kode aplikasi ikut', berkasMasuk('app/(portal)/layout.tsx') && berkasMasuk('lib/lisensi/inti.ts') && berkasMasuk('vercel.json') && berkasMasuk('.env.example'));
cek('berkas internal pemilik tidak ikut', !berkasMasuk('docs/BACKUP-DB.md') && !berkasMasuk('sql/pemeriksaan/cek-rls.sql') && !berkasMasuk('.github/workflows/ci.yml') && !berkasMasuk('scripts/lisensi/terbitkan.ts') && !berkasMasuk('scripts/terbitkan-apk.mjs') && !berkasMasuk('scripts/pemilik/buat-file-lokal.mjs') && berkasMasuk('scripts/master/buat-admin.mjs')
  && !berkasMasuk('scripts/master/buat-master.mjs') && !berkasMasuk('scripts/master/inti.mjs') && !berkasMasuk('scripts/master/netral.mjs') && !berkasMasuk('scripts/master/merek-contoh/gedung.webp'));
cek('berkas .env asli tidak ikut', !berkasMasuk('.env') && !berkasMasuk('.env.local') && !berkasMasuk('sub/.env.production'));
cek('migrasi bertahap supabase/migrations & License Manager tidak ikut', !berkasMasuk('supabase/migrations/001_platform_improvements.sql') && !berkasMasuk('scripts/lisensi/manager/aplikasi.ts'));

console.log('\nDatabase satu file');
const gabung = gabungSkema({
  '00-ekstensi.sql': '-- Diekspor x. Jalankan berurutan: 00, 01\ncreate extension if not exists pgcrypto with schema extensions;\n',
  '01-skema-public.sql': "SELECT pg_catalog.set_config('search_path', '', false);\nCREATE TABLE public.a (id int);\n",
  '02-storage.sql': 'create policy p on storage.objects using (jwt_claim(1));\n',
  '03-realtime.sql': 'alter publication supabase_realtime add table public.a;\n',
  '04-cron.sql': '-- Jadwal pg_cron\n-- Diekspor x\n\n',
});
const iStorage = gabung.lengkap.indexOf('create policy p'), iReset = gabung.lengkap.lastIndexOf("'\"$user\", public, extensions'");
cek('satu file: BEGIN/COMMIT, urutan ekstensi -> tabel -> storage -> realtime', /\nBEGIN;\n/.test(gabung.lengkap) && gabung.lengkap.trimEnd().endsWith('COMMIT;')
  && gabung.lengkap.indexOf('create extension') < gabung.lengkap.indexOf('CREATE TABLE') && iStorage < gabung.lengkap.indexOf('alter publication'));
cek('search_path dipulihkan sebelum bagian storage (pg_dump mengosongkannya)', iReset > 0 && iReset < iStorage);
cek('tanpa komentar "jalankan berurutan" & cron kosong tidak dibuat', !gabung.lengkap.includes('Jalankan berurutan') && gabung.cron === null);

console.log('\nMenu Database PTS');
const menu = buangMenuPemilik(readFileSync('app/(portal)/_kerangka/DaftarMenu.tsx', 'utf8'));
cek('menu & tautan OneDrive pemilik hilang', !menu.includes('Database PTS') && !menu.includes('1drv.ms/f/') && !menu.includes('database-pts'));
cek('menu lain utuh', menu.includes("key: 'unit-movement'") && menu.includes("key: 'daily-report'") && /INTERNAL_DAILY_KEYS = \['picket-showroom', 'daily-report', 'unit-movement'\]/.test(menu));

console.log('\nData demo');
const demo = readFileSync('scripts/master/demo/DATA-DEMO.sql', 'utf8');
const hapusDemo = readFileSync('scripts/master/demo/HAPUS-DATA-DEMO.sql', 'utf8');
cek('data demo fiktif: tanpa menu Database, password di-hash bcrypt, bisa dihapus', !demo.includes('database-pts') && /extensions\.crypt\('Demo#2026', extensions\.gen_salt\('bf', 12\)\)/.test(demo) && /DELETE FROM public\.users/.test(hapusDemo));
cek('semua id demo memakai awalan yang dihapus HAPUS-DATA-DEMO', (demo.match(/'[0-9a-f]{8}-[0-9a-f]{4}-4000-8000-[0-9a-f]{12}'/g) || []).every(x => x.startsWith("'d0000000-0000-4000-8000-")));

const daftarKunci = buangKunciPemilik("export const A = [\n  'daily-report',\n  'database-pts',\n  'unit-movement',\n];\nconst B = { 'daily-report': 'X',\n  'database-pts': { label: 'Database PTS', icon: 'x' },\n};\nconst C = ['tech-note', 'unit-movement', 'database-pts',\n];\n");
cek('pilihan menu Database PTS dibuang dari kode lain (User Management, nav)', !daftarKunci.includes('database-pts') && daftarKunci.includes("'unit-movement',\n];") && daftarKunci.includes("'daily-report': 'X',\n};"));

const ubin = buangKunciPemilik("const W = {\n  'unit-movement': ['#f1f5f9', '#334155'], 'database-pts': ['#f0fdfa', '#0f766e'],\n  'database-pts': ['#a', '#b'], 'tech-note': ['#c', '#d'],\n};\n");
cek('pasangan kunci: nilai di tengah baris ikut terbuang (ubin menu tidak rusak)', !ubin.includes('database-pts') && ubin.includes("'unit-movement': ['#f1f5f9', '#334155'],\n") && ubin.includes("  'tech-note': ['#c', '#d'],\n") && !/:\s*\[[^\]]*\]:/.test(ubin));
const menuAsli = buangMenuPemilik(readFileSync('app/(portal)/_kerangka/DaftarMenu.tsx', 'utf8'));
cek('daftar menu asli tetap kode yang sah setelah Database PTS dibuang (ikon JSX ikut terbuang utuh)', !/ellipse cx="12" cy="6" rx="7.5"/.test(menuAsli) && menuAsli.includes("'unit-movement': ik(<>"));
const proxyPaket = jagaSemuaJalur(readFileSync('proxy.ts', 'utf8'));
cek('paket pelanggan: proxy juga menjaga pindah menu (header RSC), server pemilik tetap hemat', !/key: 'rsc'/.test(proxyPaket) && /matcher: \[\n {4}'\/api\/:path\*',\n {4}'\/\(\(\?!api/.test(proxyPaket)
  && /key: 'rsc'/.test(readFileSync('proxy.ts', 'utf8')));
const edisiTs = readFileSync('lib/lisensi/edisi.ts', 'utf8');
const paketMenu = batasiMenuPaket(readFileSync('lib/lisensi/paket.ts', 'utf8'), 'ticket-troubleshooting, tools-team,integrasi', edisiTs);
cek('paket bisa dibatasi ke menu tertentu (--menu)', paketMenu.includes("MODUL_PAKET: string[] | null = ['ticket-troubleshooting', 'tools-team', 'integrasi'];"));
let tolakPiket = false;
try { batasiMenuPaket(readFileSync('lib/lisensi/paket.ts', 'utf8'), 'picket-showroom', edisiTs); } catch { tolakPiket = true; }
cek('Piket/Database tidak bisa dimasukkan ke paket pelanggan', tolakPiket && /MODUL_PAKET: string\[\] \| null = null;/.test(readFileSync('lib/lisensi/paket.ts', 'utf8')));
cek('lisensi dinyalakan hanya di paket pelanggan', nyalakanLisensi(readFileSync('lib/lisensi/mode.ts', 'utf8')).includes('WAJIB_LISENSI: boolean = true'));

console.log('\npackage.json');
const paket = JSON.parse(rapikanPaket(readFileSync('package.json', 'utf8')));
cek('skrip uji internal dibuang, skrip buat-admin ditambah', !paket.scripts.test && paket.scripts['buat-admin'] === 'node scripts/master/buat-admin.mjs' && paket.scripts.build === 'next build');
cek('ID project Supabase pemilik di skrip diganti placeholder', !/--project-id[= ]+[a-z0-9]{20}\b/.test(JSON.stringify(paket.scripts))
  && Object.values<string>(paket.scripts).some(s => s.includes('--project-id <GANTI_PROJECT_REF>')));

console.log('\nSkema SQL');
const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.abcdefghijklmnopqrstu';
const sql = bersihkanSql(`\\restrict abc\nSET transaction_timeout = 0;\nCREATE SCHEMA public;\nselect net.http_post('https://abcdefghijklmnopqrst.supabase.co/x', headers := '{"Authorization":"Bearer ${jwt}"}');\n\\unrestrict abc\n`);
cek('kunci JWT & URL project diganti placeholder', !sql.includes(jwt) && sql.includes('<GANTI_SERVICE_ROLE_KEY>') && sql.includes('https://<GANTI_PROJECT_REF>.supabase.co'));
cek('baris khusus pg_dump 17 dibuang, schema public aman dijalankan ulang', !sql.includes('\\restrict') && !sql.includes('transaction_timeout') && sql.includes('CREATE SCHEMA IF NOT EXISTS public;'));
cek('menu database-pts dibuang dari nilai bawaan allowed_menus', bersihkanSql("allowed_menus text[] DEFAULT ARRAY['form-bast'::text, 'database-pts'::text, 'unit-movement'::text]") === "allowed_menus text[] DEFAULT ARRAY['form-bast'::text, 'unit-movement'::text]");
cek('pemindai menemukan rahasia yang tersisa', cariRahasia(`x ${jwt}`).length === 1 && cariRahasia('-----BEGIN PRIVATE KEY-----').length === 1 && cariRahasia('aman').length === 0
  && cariRahasia('--project-id abcdefghijklmnopqrst').length === 1 && cariRahasia('https://abcdefghijklmnopqrst.supabase.co').length === 1
  && cariRahasia('https://<GANTI_PROJECT_REF>.supabase.co').length === 0);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
