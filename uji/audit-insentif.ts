import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { MODUL_AUDIT } from '../app/analytics-dashboard/_components/daftar-audit';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, c = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${c ? ` - ${c}` : ''}`); } };
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const isiFolder = (p: string): string[] => readdirSync(p, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? isiFolder(join(p, e.name)) : /\.tsx?$/.test(e.name) ? [join(p, e.name)] : []));

console.log('\nCatatan audit Incentive');
const migrasi = baca('supabase/migrations/090_audit_insentif_terbatas.sql');
cek('pembatas dipasang sebagai syarat tambahan, tidak dapat dilonggarkan kebijakan lain', /as restrictive for select/.test(migrasi));
cek('wewenang memakai fungsi yang sama dengan menu Incentive', /select public\.akses_insentif_input\(\)/.test(migrasi));
cek('ada berkas pembatalannya', /DROP POLICY IF EXISTS audit_trail_insentif_terbatas/.test(baca('sql/rollback/rollback-090.sql')));

const awalan = migrasi.match(/lower\(module\) not like '([a-z-]+)%'/)?.[1] ?? '-';
const nilaiModul = MODUL_AUDIT.find(m => m.kunci === 'incentive')?.nilai ?? [];
cek('semua nama modul Incentive di layar tercakup', nilaiModul.length > 0 && nilaiModul.every(n => n.startsWith(awalan)));
const pencatat = isiFolder('app/(portal)/incentive-pts').flatMap(f => {
  const isi = baca(f);
  return isi.includes('logAudit(') ? [...isi.matchAll(/module: '([^']+)'/g)].map(m => ({ f, modul: m[1] })) : [];
});
const lolos = pencatat.filter(p => !p.modul.startsWith(awalan));
cek('semua catatan yang ditulis menu Incentive tercakup', pencatat.length >= 6 && lolos.length === 0, lolos.map(p => `${p.f}: ${p.modul}`).join(', '));

console.log('\nSkema untuk pemasangan baru');
const rls = baca('sql/full-schema/04_rls.sql');
cek('tidak ada kebijakan tanpa syarat', !/(USING|WITH CHECK) \(true\)/.test(rls));
cek('catatan audit hanya dapat ditulis atas nama sendiri', /CREATE POLICY audit_trail_tambah[^;]*WITH CHECK \(\(user_id = jwt_claim\('sub'::text\)\)\)/.test(rls));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
