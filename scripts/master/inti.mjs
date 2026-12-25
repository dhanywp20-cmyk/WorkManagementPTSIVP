export const KECUALI_AWALAN = [
  '.github/', '.claude/', 'docs/', 'arsip/', 'android/', 'sql/', 'hasil/', 'hasil-master/', 'e2e/', 'uji/', 'supabase/',
];

const isiSql = teks => teks.split('\n').filter(b => b.trim() && !b.trim().startsWith('--')).join('\n').trim();

export function gabungSkema(berkas) {
  const ambil = awal => bersihkanSql(berkas[Object.keys(berkas).find(n => n.startsWith(awal)) ?? ''] ?? '')
    .split('\n').filter(b => !b.startsWith('-- Diekspor ')).join('\n');
  const cron = ambil('04');
  const bagian = [
    '-- Work Management - INSTAL DATABASE LENGKAP',
    '-- Jalankan SEKALI di project Supabase yang masih kosong (SQL Editor -> tempel -> Run, atau psql -f).',
    '-- Berisi: ekstensi, seluruh tabel, fungsi, trigger, index, RLS, bucket Storage, Realtime.',
    '-- Bila ada galat, semua dibatalkan otomatis - perbaiki penyebabnya lalu jalankan ulang file ini.',
    '',
    'BEGIN;',
    '',
    ambil('00'),
    ambil('01'),
    "SELECT pg_catalog.set_config('search_path', '\"$user\", public, extensions', false);",
    '',
    ambil('02'),
    ambil('03'),
    'COMMIT;',
    '',
  ];
  return { lengkap: bagian.join('\n'), cron: isiSql(cron) ? cron : null };
}
export const KECUALI_PERSIS = ['LICENSE', 'README.md', 'DEPLOYMENT.md', 'ARCHITECTURE.md', 'SECURITY.md'];

export const berkasMasuk = f => !KECUALI_AWALAN.some(a => f.startsWith(a)) && (!f.startsWith('scripts/') || f === 'scripts/master/buat-admin.mjs') && !KECUALI_PERSIS.includes(f) && !/(^|\/)\.env(\.|$)/.test(f.replace(/\.env\.example$/, ''));

export function buangMenuPemilik(teks) {
  let s = teks.replace(/\r\n/g, '\n');
  s = s.replace(/\n {2}\{\n {4}title: 'Database PTS',[\s\S]*?\n {2}\},(?=\n)/, '');
  s = s.replace(/\n {2}'database-pts': ik\(<>[\s\S]*?\n {2}<\/>\),(?=\n)/, '');
  s = s.replace(/'database-pts', ?/g, '').replace(/, ?'database-pts'/g, '');
  s = s.replace(/\n {2}'database-pts': [^\n]*/g, '');
  if (/database-pts|Database PTS|1drv\.ms\/f\//.test(s)) throw new Error('Menu Database PTS masih tersisa di daftar-menu.tsx');
  return s;
}

export function buangKunciPemilik(teks) {
  let s = teks.replace(/\r\n/g, '\n');
  s = s.replace(/\n[ \t]*'database-pts',(?=\n)/g, '');
  const NILAI = String.raw`(?:\[[^\]\n]*\]|'[^'\n]*'|\{[^}\n]*\}|[^,\n}\]]+)`;
  s = s.replace(new RegExp(String.raw`\n[ \t]*'database-pts'[ \t]*:[ \t]*${NILAI},?[ \t]*(?=\n)`, 'g'), '');
  s = s.replace(new RegExp(String.raw`,[ \t]*'database-pts'[ \t]*:[ \t]*${NILAI}(?=[ \t]*[,}\n])`, 'g'), '');
  s = s.replace(new RegExp(String.raw`'database-pts'[ \t]*:[ \t]*${NILAI},[ \t]*`, 'g'), '');
  s = s.replace(/'database-pts',[ \t]*/g, '').replace(/,[ \t]*'database-pts'/g, '');
  return s;
}

export function nyalakanLisensi(teks) {
  const s = teks.replace(/WAJIB_LISENSI: boolean = false/, 'WAJIB_LISENSI: boolean = true');
  if (!s.includes('WAJIB_LISENSI: boolean = true')) throw new Error('Saklar lisensi di lib/lisensi/mode.ts tidak ditemukan');
  return s;
}

export function jagaSemuaJalur(teks) {
  const s = teks.replace(/\r\n/g, '\n').replace(/\n {4}\{\n {6}source: ('[^\n]+'),\n {6}missing: \[\{ type: 'header', key: 'rsc' \}\],\n {4}\},/, '\n    $1,');
  if (/key: 'rsc'/.test(s)) throw new Error('Pengecualian header RSC di proxy.ts tidak bisa dibuang');
  return s;
}

export function batasiMenuPaket(teks, menu, edisiTs) {
  const sah = new Set([...edisiTs.matchAll(/kunci: '([a-z-]+)', nama: '[^']+', edisi:/g)].map(m => m[1]));
  if (edisiTs.includes('kunci: FITUR_INTEGRASI')) sah.add('integrasi');
  const daftar = [...new Set(menu.split(',').map(x => x.trim()).filter(Boolean))];
  const salah = daftar.filter(k => !sah.has(k));
  if (!daftar.length || salah.length) throw new Error(`Menu paket tidak dikenal: ${salah.join(', ') || '(kosong)'}. Pilihan: ${[...sah].join(', ')}`);
  const s = teks.replace('export const MODUL_PAKET: string[] | null = null;', `export const MODUL_PAKET: string[] | null = ${JSON.stringify(daftar).replace(/"/g, "'").replace(/,/g, ', ')};`);
  if (s === teks) throw new Error('Saklar MODUL_PAKET di lib/lisensi/paket.ts tidak ditemukan');
  return s;
}

export function rapikanPaket(teks) {
  const p = JSON.parse(teks);
  delete p.author;
  if (p.scripts) {
    delete p.scripts.test;
    p.scripts['buat-admin'] = 'node scripts/master/buat-admin.mjs';
    for (const k of Object.keys(p.scripts)) p.scripts[k] = p.scripts[k].replace(POLA_ID_PROJECT, '--project-id <GANTI_PROJECT_REF>');
  }
  return `${JSON.stringify(p, null, 2)}\n`;
}

const POLA_JWT = /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;
const POLA_URL_SUPABASE = /https:\/\/[a-z0-9]{20}\.supabase\.co/g;
const POLA_ID_PROJECT = /--project-id[= ]+[a-z0-9]{20}\b/g;

export function bersihkanSql(teks) {
  let s = teks.replace(/\r\n/g, '\n');
  s = s.split('\n').filter(b => !/^\\(un)?restrict\b/.test(b) && !/^SET transaction_timeout\b/.test(b)).join('\n');
  s = s.replace(/^CREATE SCHEMA public;$/m, 'CREATE SCHEMA IF NOT EXISTS public;');
  s = s.replace(/'database-pts'::text,\s*/g, '').replace(/,\s*'database-pts'::text/g, '');
  s = s.replace(POLA_JWT, '<GANTI_SERVICE_ROLE_KEY>').replace(POLA_URL_SUPABASE, 'https://<GANTI_PROJECT_REF>.supabase.co');
  return s;
}

const POLA_RAHASIA = [
  { nama: 'JWT / kunci Supabase', re: POLA_JWT },
  { nama: 'kunci rahasia Supabase', re: /sb_secret_[A-Za-z0-9_-]{10,}/g },
  { nama: 'kunci privat', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { nama: 'tautan OneDrive pemilik', re: /1drv\.ms\/f\/c\/25d404c0b5ee2b43/g },
  { nama: 'ID project Supabase', re: new RegExp(`${POLA_ID_PROJECT.source}|${POLA_URL_SUPABASE.source}`, 'g') },
];

export function cariRahasia(teks) {
  return POLA_RAHASIA.filter(p => { p.re.lastIndex = 0; return p.re.test(teks); }).map(p => p.nama);
}
