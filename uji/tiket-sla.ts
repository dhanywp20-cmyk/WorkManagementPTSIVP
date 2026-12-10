import { hitungSla, SLA_JAM, STATUS_DIPANTAU_SLA } from '../lib/tiket/sla';
import { readFileSync } from 'node:fs';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const JAM = 3_600_000;
const kini = Date.parse('2026-12-10T12:00:00Z');
const jamLalu = (j: number) => new Date(kini - j * JAM).toISOString();

console.log('\nSLA respons tiket');
cek('batas per prioritas sama dengan cron eskalasi', SLA_JAM.Critical === 4 && SLA_JAM.High === 12 && SLA_JAM.Medium === 24 && SLA_JAM.Low === 48);
cek('cron eskalasi memakai konstanta yang sama', /SLA_JAM/.test(readFileSync('app/api/cron/escalate/route.ts', 'utf8')) && /STATUS_DIPANTAU_SLA/.test(readFileSync('app/api/cron/escalate/route.ts', 'utf8')));
cek('tiket Solved / Waiting Approval tidak dipantau', hitungSla({ status: 'Solved', created_at: jamLalu(100) }, kini) === null && hitungSla({ status: 'Waiting Approval', created_at: jamLalu(100) }, kini) === null);
cek('status aktif dipantau', STATUS_DIPANTAU_SLA.includes('Pending') && STATUS_DIPANTAU_SLA.includes('In Progress'));
const aman = hitungSla({ status: 'Pending', priority: 'Medium', created_at: jamLalu(2) }, kini);
cek('Medium baru 2 jam: aman, sisa 22 jam', aman?.tingkat === 'aman' && aman.label === 'SLA sisa 22 jam');
const hampir = hitungSla({ status: 'Pending', priority: 'Critical', created_at: jamLalu(3.5) }, kini);
cek('Critical 3,5 jam: hampir (sisa 30 mnt)', hampir?.tingkat === 'hampir' && hampir.label === 'SLA sisa 30 mnt');
const lewat = hitungSla({ status: 'In Progress', priority: 'High', created_at: jamLalu(40), activity_logs: [{ created_at: jamLalu(15) }] }, kini);
cek('dihitung dari aktivitas terakhir: High 15 jam lalu = lewat 3 jam', lewat?.tingkat === 'lewat' && lewat.label === 'Lewat SLA 3 jam');
cek('tanpa prioritas = Medium', hitungSla({ status: 'Call', created_at: jamLalu(1) }, kini)?.batasJam === 24);
cek('tanggal rusak tidak memunculkan chip', hitungSla({ status: 'Pending', created_at: 'bukan-tanggal' }, kini) === null);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
