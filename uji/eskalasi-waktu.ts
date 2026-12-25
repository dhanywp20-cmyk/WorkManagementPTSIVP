import { readFileSync } from 'fs';
import { NextRequest } from 'next/server';
import { GET as ESKALASI } from '../app/api/cron/escalate/route';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info); } };

process.env.CRON_SECRET = 'uji';
const jamAsli = Date.now;
let geser = 0;
Date.now = () => jamAsli() + geser;
const jamLalu = (j: number) => new Date(Date.now() - j * 3_600_000).toISOString();

const JUMLAH = 12;
type Tiket = { id: string; project_name: string; issue_case: string; assign_name: string; status: string; priority: string; created_at: string; escalation_notified_at: string | null; activity_logs: { created_at: string }[] };
const buatTiket = (ubah: (i: number) => Partial<Tiket> = () => ({})): Tiket[] => Array.from({ length: JUMLAH }, (_, i) => ({
  id: `t${i}`, project_name: `Proyek ${i}`, issue_case: 'Mati', assign_name: `Teknisi ${i % 3}`, status: 'Pending', priority: 'High',
  created_at: jamLalu(100 + i), escalation_notified_at: null, activity_logs: [], ...ubah(i),
}));
const teknisi = [0, 1, 2].map(i => ({ full_name: `Teknisi ${i}`, phone_number: null, telegram_chat_id: `90${i}` }));
const admin = [{ phone_number: null, telegram_chat_id: '999' }];

let tiket: Tiket[] = [];
let bacaUser = 0, tanpaBatasWaktu = 0, catatanCron = '', galatTiket = false;
let jedaKirim = 5, lompatPerKirim = 0;
let sedang = 0, puncak = 0, diperbarui: string[] = [], pesan: { chat_id: string; text: string }[] = [];

const jawab = (isi: unknown, status = 200) => new Response(JSON.stringify(isi), { status, headers: { 'Content-Type': 'application/json', 'Content-Range': '0-0/0' } });
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = decodeURIComponent(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.includes('api.telegram.org')) {
    if (!init?.signal) tanpaBatasWaktu++;
    sedang++; puncak = Math.max(puncak, sedang);
    await new Promise(r => setTimeout(r, jedaKirim));
    sedang--; geser += lompatPerKirim;
    pesan.push(JSON.parse(String(init?.body)));
    return jawab({ ok: true });
  }
  const objek = new Headers(init?.headers).get('accept')?.includes('object');
  if (url.includes('/app_settings')) {
    if (init?.method === 'POST') { const b = JSON.parse(String(init.body)); if (b.key === 'cron_terakhir') catatanCron = b.value.escalate.ringkas + (b.value.escalate.ok ? '' : ' [gagal]'); return jawab([]); }
    const isi = url.includes('notifikasi.kanal') ? [{ value: JSON.stringify({ aktif: { in_app: true, whatsapp: false, telegram: true }, perEvent: { 'system.overdue_escalation': ['telegram'] } }) }] : [];
    return jawab(objek ? isi[0] ?? null : isi);
  }
  if (url.includes('/rahasia_integrasi')) return jawab(objek ? { nilai: 'token-uji' } : [{ nilai: 'token-uji' }]);
  if (url.includes('/tickets')) {
    if (init?.method === 'PATCH') { diperbarui.push(url.split('id=eq.')[1]); return jawab([]); }
    if (!url.includes('activity_logs(')) return jawab([]);
    return galatTiket ? jawab({ message: 'database sibuk', code: '57014' }, 500) : jawab(tiket);
  }
  if (url.includes('/users')) {
    if (url.includes('full_name') || url.includes('role.in.')) bacaUser++;
    if (url.includes('full_name=in.') || url.includes('full_name=eq.')) return jawab(objek ? teknisi[0] : teknisi);
    return jawab(url.includes('or=(') ? admin : []);
  }
  return jawab(objek ? null : []);
}) as typeof fetch;

const mulai = (daftar: Tiket[]) => { tiket = daftar; bacaUser = 0; tanpaBatasWaktu = 0; catatanCron = ''; puncak = 0; diperbarui = []; pesan = []; lompatPerKirim = 0; galatTiket = false; };
const panggil = () => ESKALASI(new NextRequest('http://localhost/api/cron/escalate', { headers: { authorization: 'Bearer uji' } }));

async function jalan() {
  mulai(buatTiket());
  const penuh = await (await panggil()).json();
  cek(`${JUMLAH} ticket dikabarkan, masing-masing ke handler dan admin`, penuh.escalated === JUMLAH && penuh.telegram === JUMLAH * 2 && diperbarui.length === JUMLAH, penuh);
  cek('handler yang benar menerima ticketnya', pesan.filter(p => p.chat_id === '901').every(p => p.text.includes('Teknisi 1')) && pesan.filter(p => p.chat_id === '901').length === 4, pesan.length);
  cek('daftar penerima dibaca sekali, tidak per ticket', bacaUser <= 2, bacaUser);
  cek('ticket dikirim serentak dengan jumlah terbatas', puncak > 2 && puncak <= 8, puncak);
  cek('setiap pengiriman punya batas waktu', tanpaBatasWaktu === 0, tanpaBatasWaktu);

  mulai(buatTiket()); lompatPerKirim = 6_000;
  const lambat = await (await panggil()).json();
  cek('penyedia lambat: sisa ticket ditunda, tidak hilang', lambat.escalated > 0 && lambat.tertunda > 0 && lambat.escalated + lambat.tertunda === JUMLAH, lambat);
  cek('penyedia lambat: hasil tetap tercatat untuk Kesehatan Sistem', /ditunda/.test(catatanCron), catatanCron);
  cek('yang paling lama menganggur didahulukan', diperbarui.includes(`t${JUMLAH - 1}`) && !diperbarui.includes('t0'), diperbarui);

  mulai(buatTiket(i => ({ escalation_notified_at: jamLalu(i < 6 ? 23.99 : 5) })));
  const harian = await (await panggil()).json();
  cek('jadwal harian: ticket yang dikabarkan kemarin dikabarkan lagi, yang baru saja tidak', harian.escalated === 6, harian);

  mulai(buatTiket(() => ({ activity_logs: [{ created_at: jamLalu(1) }] })));
  cek('ticket yang baru ditindaklanjuti tidak dikabarkan', (await (await panggil()).json()).escalated === 0 && pesan.length === 0);

  mulai(buatTiket()); galatTiket = true;
  const putus = await panggil();
  cek('database gagal dibaca: tercatat gagal, tidak dilaporkan "0 ticket"', putus.status === 500 && /\[gagal\]/.test(catatanCron), [putus.status, catatanCron]);

  const tanpaKunci = await ESKALASI(new NextRequest('http://localhost/api/cron/escalate'));
  cek('tanpa kunci cron ditolak', tanpaKunci.status === 401);
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { functions: Record<string, { maxDuration: number }> };
  const kunci = Object.keys(vercel.functions);
  cek('batas waktu cron 60 detik, ditulis sebelum pola umum', vercel.functions['app/api/cron/*/route.ts']?.maxDuration === 60 && kunci.indexOf('app/api/cron/*/route.ts') < kunci.indexOf('app/api/**/route.ts'));

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
}
void jalan();
