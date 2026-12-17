import { readFileSync } from 'fs';
import { NextRequest } from 'next/server';
import { POST } from '../app/api/auth/forgot-password/route';
import { POST as POST_VERIFIKASI } from '../app/api/auth/verify-otp/route';
import { kodeHubungTelegram } from '../lib/notifikasi/telegram-server';
import { polaUsername } from '../lib/notifikasi/otp-reset';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n} ${info}`); } };

type Pengguna = { id: string; username?: string; full_name: string; phone_number: string | null; telegram_chat_id: string | null };
const lengkap: Pengguna = { id: 'u1', full_name: 'Budi Uji', phone_number: '0800', telegram_chat_id: '777' };
const admin = { id: 'a1', full_name: 'Ani Admin', username: 'ani', phone_number: '0822', telegram_chat_id: '888' };
let notif: { user_id: string; ref_id: string; title: string; body: string; action_url: string }[] = [], notifLama: { ref_id: string }[] = [];
let kanal: unknown = null, merek: unknown = {}, pengguna: Pengguna | null = lengkap;
let wa: string[] = [], tg: { chat_id: string; text: string }[] = [], otpDisimpan = 0, menyentuhDb = 0;

const jawab = (isi: unknown) => new Response(JSON.stringify(isi), { status: 200, headers: { 'Content-Type': 'application/json', 'Content-Range': '0-0/0' } });
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = decodeURIComponent(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.includes('api.telegram.org')) { tg.push(JSON.parse(String(init?.body))); return jawab({ ok: true }); }
  if (url.includes('api.fonnte.com')) { wa.push(init?.body instanceof FormData ? String(init.body.get('message')) : decodeURIComponent(String(init?.body))); return jawab({ status: true }); }
  if (url.includes('/app_settings')) return jawab([{ value: url.includes('notifikasi.kanal') ? JSON.stringify(kanal) : JSON.stringify(merek) }]);
  if (url.includes('/rahasia_integrasi')) return jawab([{ nilai: 'token-uji' }]);
  menyentuhDb++;
  if (url.includes('/notifications')) { if (init?.method === 'POST') notif = JSON.parse(String(init.body)); return jawab(init?.method === 'POST' ? [] : notifLama); }
  if (url.includes('/users') && url.includes('or=(')) return jawab([admin]);
  if (url.includes('/users')) return jawab(pengguna ? [pengguna] : []);
  if (url.includes('/password_reset_otps') && init?.method === 'POST') { otpDisimpan++; return jawab([]); }
  return jawab([]);
}) as typeof fetch;

const atur = (aktif: Record<string, boolean>, reset?: string[]) => ({ aktif: { in_app: true, ...aktif }, perEvent: reset ? { 'system.password_reset': reset } : {} });
async function minta(username = 'budi@uji.test', kanalDipilih?: string) {
  wa = []; tg = []; notif = []; otpDisimpan = 0; menyentuhDb = 0;
  const r = await POST(new NextRequest('http://localhost/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ username, kanal: kanalDipilih }) }));
  return { status: r.status, isi: await r.json() as { kanal?: string[]; error?: string } };
}

async function jalan() {
  kanal = atur({ whatsapp: false, telegram: true }, ['telegram']);
  let h = await minta();
  cek('WA mati, Telegram menyala: kode terkirim ke chat milik akun', tg.length === 1 && tg[0].chat_id === '777' && wa.length === 0 && otpDisimpan === 1);
  cek('pesan Telegram memuat kode 6 digit tanpa tanda bintang', /\b\d{6}\b/.test(tg[0]?.text ?? '') && !tg[0].text.includes('*'));
  const jawabanAda = JSON.stringify(h);

  pengguna = null; h = await minta();
  cek('akun tidak ada: jawaban sama persis, tidak ada yang dikirim', JSON.stringify(h) === jawabanAda && !tg.length && !otpDisimpan);
  pengguna = { ...lengkap, telegram_chat_id: null }; h = await minta();
  cek('Telegram belum terhubung: jawaban sama, OTP tidak dibuat', JSON.stringify(h) === jawabanAda && !tg.length && !wa.length && !otpDisimpan);

  pengguna = lengkap; kanal = atur({ whatsapp: true, telegram: true });
  h = await minta();
  cek('bawaan: terkirim ke WhatsApp dan Telegram', wa.length === 1 && tg.length === 1 && h.isi.kanal?.join() === 'whatsapp,telegram');
  h = await minta(undefined, 'telegram');
  cek('pengguna memilih Telegram: hanya Telegram', tg.length === 1 && !wa.length && h.isi.kanal?.join() === 'telegram');
  h = await minta(undefined, 'whatsapp');
  cek('pengguna memilih WhatsApp: hanya WhatsApp', wa.length === 1 && !tg.length && h.isi.kanal?.join() === 'whatsapp');
  pengguna = { ...lengkap, telegram_chat_id: null }; h = await minta(undefined, 'telegram');
  cek('memilih Telegram yang belum terhubung: jawaban netral, tidak dialihkan ke WA', h.status === 200 && !wa.length && !tg.length && !otpDisimpan);
  pengguna = { ...lengkap, phone_number: null }; await minta();
  cek('tanpa nomor WA tetap dapat lewat Telegram', tg.length === 1 && wa.length === 0);

  pengguna = lengkap; kanal = atur({ whatsapp: true, telegram: true }, ['whatsapp']); await minta();
  cek('Telegram tidak dicentang: hanya WhatsApp', wa.length === 1 && tg.length === 0);
  h = await minta(undefined, 'telegram');
  cek('memilih kanal yang dimatikan admin: pakai yang menyala, jawabannya jujur', wa.length === 1 && !tg.length && h.isi.kanal?.join() === 'whatsapp');
  kanal = atur({ whatsapp: false, telegram: false }); h = await minta();
  cek('semua kanal mati: ditolak dengan pesan jelas', h.status === 503 && !!h.isi.error && !otpDisimpan);

  pengguna = { ...lengkap, telegram_chat_id: null }; h = await minta(undefined, 'admin');
  cek('memilih Admin: notifikasi masuk ke admin walau semua kanal mati, tanpa OTP', h.status === 200 && notif.length === 1 && notif[0].user_id === 'a1'
    && notif[0].ref_id === 'u1' && notif[0].action_url === 'admin:settings' && notif[0].body.includes('Budi Uji') && !otpDisimpan);
  const jawabanAdmin = JSON.stringify(h);
  notifLama = [{ ref_id: 'u1' }]; h = await minta(undefined, 'admin');
  cek('Admin: permintaan sama dalam 1 jam tidak diulang', !notif.length && JSON.stringify(h) === jawabanAdmin);
  notifLama = Array.from({ length: 20 }, (_, i) => ({ ref_id: `x${i}` })); await minta(undefined, 'admin');
  cek('Admin: paling banyak 20 akun per jam', !notif.length);
  notifLama = []; pengguna = null; h = await minta(undefined, 'admin');
  cek('Admin: akun tidak ada, jawaban sama dan admin tidak diganggu', !notif.length && JSON.stringify(h) === jawabanAdmin);
  pengguna = lengkap;

  kanal = atur({ whatsapp: false, telegram: true }); await minta(undefined, 'admin');
  cek('Admin: ikut dikirim ke Telegram admin, bukan ke pemohon', tg.length === 1 && tg[0].chat_id === '888');

  kanal = atur({ whatsapp: false, telegram: true }, ['telegram']);
  merek = { pesanOtpLupa: 'Hai {nama}, kode {kode} untuk {menit} menit' }; await minta();
  cek('isi pesan mengikuti Dashboard Setting', /^Hai Budi Uji, kode \d{6} untuk 10 menit$/.test(tg[0]?.text ?? ''), tg[0]?.text);
  merek = { pesanOtpLupa: 'lupa menaruh kode' }; await minta();
  cek('pesan tanpa {kode} kembali ke bawaan', /\b\d{6}\b/.test(tg[0]?.text ?? ''));

  for (const u of ['%', 'bud*', 'b%@uji.test']) { await minta(u); cek(`tanda pengganti "${u}" tidak mencari akun`, menyentuhDb === 0 && !tg.length); }
  menyentuhDb = 0;
  const v = await POST_VERIFIKASI(new NextRequest('http://localhost/api/auth/verify-otp', { method: 'POST', body: JSON.stringify({ username: 'bud*', otp: '123456', newPassword: 'Rahasia123' }) }));
  cek('verifikasi dengan tanda pengganti ditolak', v.status === 400);
  cek('garis bawah pada username tetap harfiah', polaUsername('a_b@x.id') === 'a\\_b@x.id');

  const kode = kodeHubungTelegram('u1', 'token-a');
  cek('kode hubung Telegram: sah untuk tautan, beda tiap akun', /^[\w-]{1,64}$/.test(kode) && kode !== kodeHubungTelegram('u2', 'token-a'));
  const rute = readFileSync('app/api/notifikasi/telegram/route.ts', 'utf8');
  cek('menghubungkan Telegram memakai kode rahasia & chat pribadi', !rute.includes('/start ${jaga.user.id}`') && /=== perintah && u\.message\.chat\?\.type === 'private'/.test(rute));

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
}
void jalan();
