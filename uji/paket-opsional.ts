import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const muat = createRequire(`${process.cwd()}/package.json`);
let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

const SUMBER = 'node_modules/unzipper/lib/Open/index.js';
const alias = (muat('./next.config.js') as { turbopack?: { resolveAlias?: Record<string, string> } }).turbopack?.resolveAlias ?? {};
const diminta = [...readFileSync(SUMBER, 'utf8').matchAll(/require\(['"]([^'".][^'"]*)['"]\)/g)].map(m => m[1]).filter(n => !n.startsWith('node:'));
const terpasang = (n: string) => { try { muat.resolve(n); return true; } catch { return false; } };
const kurang = diminta.filter(n => !terpasang(n));

console.log('\nPaket opsional milik pustaka Excel');
cek('paket yang tidak terpasang dialihkan supaya build tidak gagal', kurang.every(n => n in alias));
cek('tujuan pengalihan benar-benar ada', Object.values(alias).every(p => existsSync(p)));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
