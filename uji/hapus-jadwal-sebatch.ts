import { readFileSync } from 'fs';
import { jumlahJadwal, kunciJadwal } from '@/app/(portal)/reminder-schedule/_components/daftar/olah-data';

let gagal = 0;
const cek = (s: boolean, l: string) => { console.log(`${s ? 'OK  ' : 'GAGAL'}  ${l}`); if (!s) gagal++; };

const d = 'app/(portal)/reminder-schedule/_components/';
const lima = ['12', '13', '14', '15', '16'].map((h, i) => ({ id: `h${i}`, batch_id: 'B1', due_date: `2026-12-${h}` }));
const lepas = { id: 'x', batch_id: null };

console.log('1. Hitungan: jadwal multi-hari = 1');
cek(jumlahJadwal(lima) === 1, '5 hari 1 batch = 1 jadwal');
cek(jumlahJadwal([...lima, lepas]) === 2, '5 hari 1 batch + 1 jadwal lepas = 2');
cek(kunciJadwal(lepas) !== kunciJadwal({ id: 'y', batch_id: null }), 'jadwal tanpa batch tidak saling menyatu');

console.log('\n2. Hapus satu jadwal');
const st = readFileSync(d + 'hooks/useAksiStatus.ts', 'utf8');
cek(/hapus\.eq\('batch_id', deleteTarget\.batch_id\)/.test(st), 'punya batch -> hapus semua baris sebatch');
cek(/: hapus\.eq\('id', deleteTarget\.id\)/.test(st), 'tanpa batch -> hapus 1 baris saja');
cek(/Jadwal tidak terhapus/.test(st), '0 baris terhapus (RLS) tidak dilaporkan berhasil');
const pop = readFileSync(d + 'modal/PopupRingkas.tsx', 'utf8');
const hal = readFileSync('app/(portal)/reminder-schedule/page.tsx', 'utf8');
cek(/Semua harinya ikut terhapus sekaligus/.test(pop) && /reminders=\{reminders\}/.test(hal), 'konfirmasi menyebut jumlah hari yang ikut terhapus');

console.log('\n3. Hapus massal (Select)');
const ms = readFileSync(d + 'hooks/useAksiMassalJadwal.ts', 'utf8');
cek(/\.delete\(\)\.in\('batch_id', batch\)/.test(ms), 'hari sebatch yang tersembunyi filter ikut terhapus');
cek(/jumlah=\{jumlahJadwal\(/.test(hal), 'konfirmasi massal menghitung jadwal, bukan hari');
const fb = readFileSync(d + 'daftar/FilterBar.tsx', 'utf8');
cek(/\{jumlahDipilih\} jadwal dipilih/.test(fb) && /\{jumlahJadwal\(filteredReminders\)\}/.test(fb), '"jadwal dipilih" & angka Schedule List per jadwal');

console.log(gagal === 0 ? '\nLULUS' : `\n${gagal} GAGAL`);
process.exit(gagal ? 1 : 0);
