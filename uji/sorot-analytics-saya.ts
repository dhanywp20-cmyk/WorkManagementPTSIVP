import { readFileSync } from 'node:fs';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, info = '') => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); } };

const w = readFileSync('app/(portal)/dashboard/_components/widgets/SalesAnalyticsWidget.tsx', 'utf8');
const css = bacaGaya();

cek('kotak Analytics Saya bisa diklik membuka menunya', /<button type="button" onClick=\{onBuka\}/.test(w) && ['reminder-schedule', 'request-design-project', 'form-bast', 'ticket-troubleshooting'].every(m => w.includes(`onBuka={() => openMenu('${m}')}`)));
cek('label jumlah aktif/pending tampil di pojok kotak', /className="bb-stat-pil" data-nada=\{perhatian\.nada\}/.test(w) && /perlu\(data\.schedule\.active, 'aktif'\)/.test(w));
cek('Design: pending dulu, lalu diproses', /perlu\(data\.project\.pending, 'pending'\) \?\? perlu\(data\.project\.progress, 'diproses'\)/.test(w));
cek('Ticket overdue = merah, lalu aktif', /perlu\(data\.ticket\.overdue, 'overdue', 'merah'\) \?\? perlu\(data\.ticket\.open, 'aktif'\)/.test(w) && /overdue: tk\.filter\(t => t\.status === 'Overdue'\)/.test(w));
cek('tidak ada yang terbuka = ✓ Selesai (hijau)', /data-nada="hijau">✓ Selesai/.test(w));
cek('gaya: bingkai & warna lembut per tingkat, tanpa warna mentah inline di kotak', /\.bb-stat\[data-perhatian="kuning"\] \{[^}]*border-color/.test(css) && /\.bb-stat\[data-perhatian="merah"\]/.test(css) && !/style=\{\{ background: '#ffffff'/.test(w));
cek('tanpa query tambahan (hemat egress)', (w.match(/supabase\.from\(/g) ?? []).length === 4);

const chip = readFileSync('components/shared/ChipVersi.tsx', 'utf8');
cek('chip versi hanya menampilkan versi, tanpa kode commit', /v\{VERSI\}/.test(chip) && !/KOMIT/.test(chip));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
