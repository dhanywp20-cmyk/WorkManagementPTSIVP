import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';
import { escObjek, urlAman } from '../lib/dokumen/lembar-cetak';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}${info ? ` - ${info}` : ''}`); }
}

const PENJAGA = /pastikanMasuk|pastikanMenu|muatRequest|pastikanAdmin|getSessionUser|ambilAkun|verifikasiToken|jawabMonitor|CRON_SECRET|cariChecklistShare|tokenSah|pesertaDari|muatKelasToken/;
const PUBLIK: Record<string, string> = {
  'auth/login': 'masuk', 'auth/login-2fa': 'masuk tahap 2 (tantangan bertanda tangan)', 'auth/logout': 'keluar',
  'auth/forgot-password': 'minta OTP (dibatasi per username)', 'auth/verify-otp': 'ganti password dengan OTP (dibatasi)',
  'auth/register': 'pendaftaran akun tamu (Pending Approval)', 'auth/session': 'cek sesi milik cookie sendiri',
  'auth/2fa': 'tantangan 2FA', 'health': 'tanda hidup tanpa DB', 'galat': 'laporan galat klien (dibatasi)',
  'push/vapid-public-key': 'kunci publik', 'lisensi/status': 'edisi & masa berlaku lisensi, tanpa kunci', 'android': 'info rilis aplikasi', 'android/unduh': 'unduh APK',
  'setup': 'pemasangan pertama: wajib kunci lisensi bertanda tangan, tertutup setelah admin ada & di server pemilik',
  'kelas/[token]': 'kelas eksternal: token kelas (TOKEN_SAH) + token peserta (x-peserta, di-hash)',
};

const rute: string[] = [];
const jelajah = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) jelajah(p); else if (n === 'route.ts') rute.push(p); } };
jelajah('app/api');

console.log(`\n1. ${rute.length} route API memeriksa sesi / token sendiri`);
for (const p of rute.sort()) {
  const kunci = p.replace(/\\/g, '/').replace(/^app\/api\//, '').replace(/\/route\.ts$/, '');
  const isi = readFileSync(p, 'utf8');
  if (PUBLIK[kunci]) { cek(`${kunci}: publik (${PUBLIK[kunci]})`, true); continue; }
  cek(`${kunci}: dijaga`, PENJAGA.test(isi), 'tidak ada pemeriksaan sesi/token - tambahkan penjaga atau daftarkan sebagai PUBLIK beserta alasannya');
}
const tg = readFileSync('app/api/notifikasi/telegram/route.ts', 'utf8');
const iKirim = tg.indexOf('/sendMessage'), iJaga = tg.lastIndexOf('pastikanMasuk(req)', iKirim);
cek('telegram: jalur kirim biasa memanggil pastikanMasuk sebelum sendMessage', iKirim > 0 && iJaga > tg.indexOf("body.aksi === 'putuskan'"));
const ai = readFileSync('app/api/ai/generate/route.ts', 'utf8');
cek('ai/generate: sesi diperiksa sebelum token Gemini dibaca', ai.indexOf('pastikanMasuk(request)') > 0 && ai.indexOf('pastikanMasuk(request)') < ai.indexOf("bacaRahasia('ai.gemini_token"));

console.log('\n2. Lembar cetak: escape & tautan aman');
const t = escObjek({ project_name: '<img src=x onerror=alert(1)>', n: 3, activity_logs: [{ notes: '"><script>x</script>', ok: true }] });
cek('teks di-escape (termasuk di dalam array log)', t.project_name === '&lt;img src=x onerror=alert(1)&gt;' && t.activity_logs[0].notes === '&quot;&gt;&lt;script&gt;x&lt;/script&gt;');
cek('angka & boolean tidak diubah', t.n === 3 && t.activity_logs[0].ok === true);
cek('urlAman: https & jalur aplikasi lolos', urlAman('https://x.supabase.co/a.png') === 'https://x.supabase.co/a.png' && urlAman('/ticketing') === '/ticketing');
cek('urlAman: javascript:, data:, //luar ditolak', urlAman('javascript:alert(1)') === '' && urlAman(' JaVaScRiPt:x') === '' && urlAman('data:text/html,x') === '' && urlAman('//evil.com') === '');
cek('lampiran Request Design: muatRequest memeriksa sesi lalu membaca request sebagai user (RLS)', (() => {
  const l = readFileSync('lib/request-desain/lampiran-server.ts', 'utf8');
  return l.includes('pastikanMasuk(req)') && l.includes("klienSebagaiUser(user).from('project_requests')");
})());
for (const r of ['desain', 'led', 'sld', 'sld/katalog', 'objek-saya', 'produk', 'referensi-led', 'template-kategori', 'file']) {
  const isi = readFileSync(`app/api/tools-team/${r}/route.ts`, 'utf8');
  cek(`tools-team/${r}: wajib izin menu tools-team`, isi.includes("pastikanMenu(req, 'tools-team')") && !isi.includes('pastikanMasuk('));
}
for (const f of ['app/(portal)/ticketing/_components/data/cetak-ticket.ts', 'app/(portal)/form-require-project/_components/dokumen/cetak-request.ts']) {
  const isi = readFileSync(f, 'utf8');
  cek(`${f.split('/').pop()}: data di-escape lewat escObjek sebelum ditulis`, /= escObjek\(asli\)/.test(isi) && isi.indexOf('escObjek(asli)') < isi.indexOf('document.write'));
}

console.log(`\n${lulus}/${lulus + gagal} lulus`);
process.exit(gagal ? 1 : 0);
