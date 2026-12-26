import { readFileSync } from 'node:fs';
import { klasterSementara, sebagai } from './klaster.mjs';

let lulus = 0, gagal = 0;
const cek = (nama, benar, rinci = '') => {
  if (benar) { lulus++; console.log(`  ok    ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}${rinci ? ` - ${rinci}` : ''}`); }
};
const baca = p => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const potong = (berkas, pola) => { const m = baca(berkas).match(pola); if (!m) throw new Error(`Bagian tidak ditemukan di ${berkas}`); return m[0]; };
const fungsi = (berkas, nama) => potong(berkas, new RegExp(`CREATE OR REPLACE FUNCTION (public\\.)?${nama}\\([\\s\\S]*?\\$\\$;`));

const PERAN = `create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;`;
const HAK = `grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;`;

const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const klaim = (n, user_role, lain = {}) => ({ sub: id(n), username: `akun${n}`, full_name: `Akun ${n}`, user_role, ...lain });
const ORANG = {
  admin: klaim(1, 'admin'), penuh: klaim(2, 'team', { access_level: 'full' }), petugas: klaim(3, 'guest'),
  tim: klaim(4, 'team'), timLihat: klaim(5, 'team'), pimpinan: klaim(6, 'guest'), sales: klaim(7, 'sales'), pencatat: klaim(8, 'team'),
  petugasTim: klaim(9, 'team'),
};

const SKEMA = `
create table users (id uuid primary key, incentive_akses text, allow_incentive_input boolean, pimpinan boolean, allowed_menus text[]);
create table audit_trail (id uuid primary key default gen_random_uuid(), user_id text, user_name text, action text not null, module varchar(100) not null, target_id text, notes text);
create table project_requests (id uuid primary key, requester_id text);
create table reminders (id uuid primary key, requester_id text);
create table tickets (id uuid primary key, requester_id text);
insert into users values ('${id(1)}'), ('${id(2)}'), ('${id(4)}'), ('${id(7)}'), ('${id(8)}');
insert into users (id, incentive_akses, allowed_menus) values ('${id(3)}', 'input', '{incentive-pts}'), ('${id(5)}', 'lihat', '{incentive-pts}'), ('${id(9)}', 'input', '{incentive-pts}');
insert into users (id, pimpinan) values ('${id(6)}', true);
insert into project_requests values ('${id(91)}', '${id(7)}');
insert into audit_trail (user_id, user_name, action, module, target_id) values
  ('${id(1)}', 'Akun 1', 'delete', 'incentive', null), ('${id(3)}', 'Akun 3', 'update', 'incentive-pts', '${id(91)}'),
  ('${id(1)}', 'Akun 1', 'update', 'Incentive-Baru', null), ('${id(8)}', 'Akun 8', 'create', 'incentive', null),
  ('${id(1)}', 'Akun 1', 'update', 'project', '${id(91)}'), ('${id(1)}', 'Akun 1', 'update', 'ticket', null);`;

const KEBIJAKAN = [
  ...['audit_trail', 'project_requests', 'reminders', 'tickets'].map(t => `alter table ${t} enable row level security;`),
  ...['project_requests', 'reminders', 'tickets'].map(t => `create policy baca on ${t} for select using (requester_id = jwt_claim('sub') or lingkup_semua());`),
  'create policy audit_trail_baca on public.audit_trail for select to anon, authenticated using (false);',
  potong('supabase/migrations/065_rls_reminders_audit_lebih_cepat.sql', /alter policy audit_trail_baca[\s\S]*?\n\);/),
  potong('sql/keamanan/hardening-tutup-insert-anonim.sql', /CREATE POLICY "audit_trail_tambah"[\s\S]*?;/),
].join('\n');

const FONDASI = [
  fungsi('sql/keamanan/rls-project-progress.sql', 'jwt_claim'), fungsi('sql/keamanan/rls-lingkup-project.sql', 'jwt_user_id'),
  fungsi('sql/keamanan/rls-lingkup-project.sql', 'lingkup_semua'), fungsi('sql/keamanan/full-access-jwt-dan-delete-rls.sql', 'admin_atau_full_access'),
  fungsi('supabase/migrations/034_akun_pimpinan.sql', 'pimpinan_lihat_semua'), fungsi('sql/insentif/incentive-full-access-cascade.sql', 'akses_insentif'),
  fungsi('sql/keamanan/incentive-akses-konfigurasi.sql', 'akses_insentif_input'),
].join('\n');

function ujiAudit(jalankan) {
  jalankan('postgres', 'create database audit;');
  jalankan('audit', [HAK, SKEMA, FONDASI, KEBIJAKAN].join('\n'));
  const hitung = (siapa, saring) => Number(jalankan('audit', sebagai(siapa, `select count(*) from audit_trail where ${saring}`)).keluaran);
  const insentif = siapa => hitung(siapa, `module ilike 'incentive%'`);
  const lainnya = siapa => hitung(siapa, `module not ilike 'incentive%'`);
  const sebelum = Object.fromEntries(Object.entries(ORANG).map(([k, v]) => [k, lainnya(v)]));
  const petugasSebelum = insentif(ORANG.petugas);

  console.log('\nSebelum migrasi 090');
  cek('kebocoran terbukti: akun tim biasa membaca semua catatan Incentive', insentif(ORANG.tim) === 4, String(insentif(ORANG.tim)));

  const migrasi = baca('supabase/migrations/090_audit_insentif_terbatas.sql');
  jalankan('audit', migrasi);
  jalankan('audit', migrasi);

  console.log('\nSesudah migrasi 090 (dijalankan dua kali)');
  cek('admin, Full Access, dan petugas Incentive dari tim membaca semuanya', [ORANG.admin, ORANG.penuh, ORANG.petugasTim].every(o => insentif(o) === 4));
  cek('petugas berperan guest: haknya tetap, tidak berkurang dan tidak bertambah', petugasSebelum === 1 && insentif(ORANG.petugas) === 1);
  cek('akun tim tanpa wewenang tidak membaca satu pun', insentif(ORANG.tim) === 0);
  cek('akses "Lihat saja" tidak membaca catatan orang lain', insentif(ORANG.timLihat) === 0);
  cek('pimpinan tanpa akses Incentive tidak membacanya', insentif(ORANG.pimpinan) === 0);
  cek('sales tidak membacanya walau proyeknya sendiri', insentif(ORANG.sales) === 0);
  cek('pencatat tetap melihat catatannya sendiri saja', insentif(ORANG.pencatat) === 1);
  cek('tanpa login tidak membaca apa pun', insentif({}) === 0 && lainnya({}) === 0 && insentif({ sub: '' }) === 0);
  cek('catatan modul lain tidak berubah untuk semua peran', Object.entries(ORANG).every(([k, v]) => lainnya(v) === sebelum[k]) && sebelum.tim === 2 && sebelum.sales === 1);

  console.log('\nPercobaan melewati pembatasan');
  const coba = (siapa, sql) => jalankan('audit', sebagai(siapa, sql), { ketat: false });
  cek('mengganti nama modul supaya lolos: 0 baris', coba(ORANG.tim, `with u as (update audit_trail set module = 'project' returning 1) select count(*) from u`).keluaran === '0');
  cek('menghapus catatan: 0 baris', coba(ORANG.tim, `with h as (delete from audit_trail returning 1) select count(*) from h`).keluaran === '0');
  cek('menulis atas nama orang lain ditolak', /row-level security/.test(coba(ORANG.tim, `insert into audit_trail (user_id, action, module) values ('${id(1)}', 'update', 'incentive')`).galat));
  cek('mengaku petugas lewat klaim karangan tidak dikenali', insentif({ ...ORANG.tim, incentive_akses: 'penuh' }) === 0);
  cek('mencatat atas nama sendiri tetap berhasil', coba(ORANG.tim, `insert into audit_trail (user_id, action, module) values ('${id(4)}', 'update', 'ticket') returning module`).keluaran === 'ticket');

  jalankan('audit', baca('sql/rollback/rollback-090.sql'));
  console.log('\nPembatalan');
  cek('rollback mengembalikan keadaan semula', insentif(ORANG.tim) === 4 && lainnya(ORANG.tim) === sebelum.tim);
}

function ujiEkspor(jalankan) {
  jalankan('postgres', 'create database ekspor;');
  jalankan('ekspor', HAK);
  for (const b of ['01_tables', '02_constraints', '03_indexes', '05_functions_triggers', '04_rls']) jalankan('ekspor', baca(`sql/full-schema/${b}.sql`), { ketat: false });
  const angka = sql => jalankan('ekspor', sql).keluaran;

  console.log('\nPemasangan baru dari sql/full-schema');
  const terbuka = angka(`select string_agg(tablename || '.' || policyname, ', ') from pg_policies where schemaname = 'public' and permissive = 'PERMISSIVE' and 'true' in (qual, with_check)`);
  cek('tidak ada kebijakan tanpa syarat', terbuka === '', terbuka);
  const TABEL = ['activity_logs', 'audit_trail', 'incentive_splits', 'kpi_snapshot_members', 'notifications', 'project_requests', 'reminders', 'tickets', 'users'];
  const berkebijakan = angka(`select count(distinct tablename) from pg_policies where schemaname = 'public' and tablename in (${TABEL.map(t => `'${t}'`).join()})`);
  cek('kebijakan sembilan tabel yang diperbaiki terpasang', berkebijakan === String(TABEL.length), berkebijakan);
  const tulis = (siapa, sql) => jalankan('ekspor', sebagai(siapa, sql), { ketat: false });
  const palsu = `insert into audit_trail (user_id, user_name, action, module) values ('${id(1)}', 'Akun 1', 'delete', 'user')`;
  cek('tanpa login tidak dapat menulis catatan audit palsu', /row-level security/.test(tulis({}, palsu).galat));
  cek('akun lain tidak dapat menulis atas nama admin', /row-level security/.test(tulis(ORANG.tim, palsu).galat));
  cek('admin tetap dapat mencatat', tulis(ORANG.admin, palsu).galat === '');
}

const klaster = await klasterSementara();
try {
  klaster.jalankan('postgres', PERAN);
  ujiAudit(klaster.jalankan);
  ujiEkspor(klaster.jalankan);
} finally {
  await klaster.tutup();
}
console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
