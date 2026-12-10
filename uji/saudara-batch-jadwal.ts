import { saudaraBatch } from '@/app/(portal)/reminder-schedule/_components/olah-data';

let gagal = 0;
const cek = (s: boolean, l: string) => { console.log(`${s ? 'OK  ' : 'GAGAL'}  ${l}`); if (!s) gagal++; };

type R = { id: string; batch_id: string | null; assigned_to: string | null };
const rsud: R = { id: 'rsud', batch_id: null, assigned_to: '' };
const anugerah: R = { id: 'anugerah', batch_id: null, assigned_to: null };
const bkn: R = { id: 'bkn', batch_id: null, assigned_to: '' };
const hari1: R = { id: 'h1', batch_id: 'b-1', assigned_to: null };
const hari2: R = { id: 'h2', batch_id: 'b-1', assigned_to: null };
const hari3: R = { id: 'h3', batch_id: 'b-1', assigned_to: 'staf_lain' };
const lain: R = { id: 'lain', batch_id: 'b-2', assigned_to: null };
const semua = [rsud, anugerah, bkn, hari1, hari2, hari3, lain];

cek(saudaraBatch(rsud, semua).length === 0, 'Tiket tanpa batch tidak menyeret tiket lain tanpa batch (null === null)');
cek(saudaraBatch(anugerah, semua).length === 0, 'Tiket kedua tanpa batch juga berdiri sendiri');
cek(JSON.stringify(saudaraBatch(hari1, semua).map(x => x.id)) === '["h2"]', 'Request multi-hari tetap ikut: hanya hari lain di batch sama yang belum di-assign');
cek(!saudaraBatch(hari1, semua).some(x => x.id === 'lain'), 'Batch lain tidak ikut');

console.log(gagal === 0 ? '\nLULUS' : `\n${gagal} GAGAL`);
process.exit(gagal ? 1 : 0);
