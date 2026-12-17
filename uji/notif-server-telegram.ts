import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';
import { NextRequest } from 'next/server';
import { GET as DIGEST } from '../app/api/cron/digest/route';
import { GET as ESKALASI } from '../app/api/cron/escalate/route';
import { PATCH as BANDING } from '../app/api/tools-team/perbandingan/pengajuan/route';
import { kirimNotifServer, tanpaFormatWA } from '../lib/notifikasi/kirim-server';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info); } };

process.env.CRON_SECRET = 'uji';
const ID = '11111111-1111-4111-8111-111111111111';
const teknisi = { id: 'u1', username: 'budi', full_name: 'Budi Uji', role: 'team', team_type: 'Team Services', jabatan: null, phone_number: '0811', telegram_chat_id: '901' };
const admin = { id: 'u2', username: 'ani', full_name: 'Ani Uji', role: 'superadmin', team_type: null, jabatan: null, phone_number: null, telegram_chat_id: '902' };
const jamLalu = (j: number) => new Date(Date.now() - j * 3_600_000).toISOString();
let aktif = { in_app: true, whatsapp: false, telegram: true };
let perEvent: Record<string, string[]> = {};
let wa = 0, tg: { chat_id: string; text: string }[] = [], tolakTelegram = false;
let catatan = '';

const tiket = [{ id: 't1', project_name: 'Proyek_A', issue_case: 'Mati', assign_name: 'Budi Uji', status: 'Pending', priority: 'High', created_at: jamLalu(500), escalation_notified_at: null, activity_logs: [], is_deleted: false }];
const isiTabel = (url: string): unknown[] => {
  if (url.includes('/app_settings')) return url.includes('notifikasi.kanal') ? [{ value: JSON.stringify({ aktif, perEvent }) }] : [];
  if (url.includes('/rahasia_integrasi')) return [{ nilai: 'token-uji' }];
  if (url.includes('/user_sessions')) return [{ user_id: 'u2', expires_at: jamLalu(-5) }];
  if (url.includes('/tools_perbandingan')) return [{ id: ID, judul: 'A vs B', status: 'menunggu', dibuat_oleh: 'u1' }];
  if (url.includes('/tickets')) return url.includes('escalation_notified_at') || url.includes('status=not.in') ? tiket : [];
  if (url.includes('/users')) {
    if (url.includes('id=eq.u2')) return [admin];
    if (url.includes('id=eq.u1') || url.includes('full_name=eq.')) return [teknisi];
    return url.includes('or=(') ? [admin] : [teknisi, admin];
  }
  return [];
};
const jawab = (isi: unknown) => new Response(JSON.stringify(isi), { status: 200, headers: { 'Content-Type': 'application/json', 'Content-Range': '0-0/0' } });
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = decodeURIComponent(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.includes('api.telegram.org')) { if (!tolakTelegram) tg.push(JSON.parse(String(init?.body))); return jawab({ ok: !tolakTelegram, description: 'diblokir' }); }
  if (url.includes('api.fonnte.com')) { wa++; return jawab({ status: true }); }
  if (url.includes('/app_settings') && init?.method === 'POST') { catatan = String(init.body); return jawab([]); }
  const isi = isiTabel(url);
  return jawab(new Headers(init?.headers).get('accept')?.includes('object') ? isi[0] ?? null : isi);
}) as typeof fetch;

const jamAsli = Date.now;
let geser = 0;
Date.now = () => jamAsli() + geser;
const mulai = (a: Partial<typeof aktif>, e: Record<string, string[]> = {}) => { aktif = { in_app: true, whatsapp: false, telegram: true, ...a }; perEvent = e; wa = 0; tg = []; geser += 31_000; };
const cron = () => new NextRequest('http://localhost/api/cron', { headers: { authorization: 'Bearer uji' } });
const chat = () => tg.map(t => t.chat_id).sort().join();

async function jalan() {
  mulai({}, { 'system.overdue_escalation': ['telegram'] });
  const e = await (await ESKALASI(cron())).json();
  cek('eskalasi: WA mati, Telegram sampai ke handler dan admin tanpa nomor WA', chat() === '901,902' && wa === 0 && e.telegram === 2, [tg, e]);
  cek('eskalasi: jumlah terkirim dicatat untuk Kesehatan Sistem', catatan.includes('Telegram 2'), catatan);
  mulai({}, { 'system.overdue_escalation': [] }); await ESKALASI(cron());
  cek('eskalasi: centang dilepas, tidak ada yang dikirim (cache server kedaluwarsa)', !tg.length && !wa);

  mulai({}, { 'system.digest': ['telegram'] });
  const d = await (await DIGEST(cron())).json();
  cek('ringkasan harian: satu pesan Telegram per orang, tidak ganda', d.ok && chat() === '901' && d.telegram === 1, [d, tg]);
  mulai({}, { 'system.digest': ['whatsapp'] }); await DIGEST(cron());
  cek('ringkasan harian: centang Telegram dilepas, tidak dikirim', !tg.length);

  mulai({});
  const r = await BANDING(new NextRequest('http://localhost/api/tools-team/perbandingan/pengajuan', {
    method: 'PATCH', headers: { cookie: 'ivp_session=uji' }, body: JSON.stringify({ id: ID, aksi: 'tolak', catatan: 'Lengkapi harga' }),
  }));
  cek('Product Comparison: hasil verifikasi sampai ke Telegram pengaju', r.status === 200 && chat() === '901' && tg[0].text.includes('Lengkapi harga'), [r.status, tg]);

  mulai({ whatsapp: true });
  const h = await kirimNotifServer([teknisi, { ...teknisi, phone_number: '+62 811' }, admin], 'tes', 'system.overdue_escalation');
  cek('nomor dan chat yang sama hanya dikirimi sekali', wa === 1 && chat() === '901,902' && h.whatsapp === 1, [wa, tg, h]);
  mulai({}); tolakTelegram = true;
  const g = await kirimNotifServer([teknisi], 'tes', 'system.overdue_escalation');
  cek('Telegram menolak: dihitung gagal, tidak melempar galat', g.gagal === 1 && g.telegram === 0);
  cek('format WA dibuang, garis bawah di nama/tautan utuh', tanpaFormatWA('*Halo* Proyek_A_1\n   _besok_ https://x.id/a_b') === 'Halo Proyek_A_1\n   besok https://x.id/a_b');

  const rute = (dir: string): string[] => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? rute(p) : n === 'route.ts' ? [p] : []; });
  const salah = rute('app/api').filter(f => /from '@\/lib\/(wa\/inti|notifikasi\/telegram-pribadi)'/.test(readFileSync(f, 'utf8')));
  cek('tidak ada route API memakai pengirim khusus peramban', salah.length === 0, salah);

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
}
void jalan();
