import http from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generateKeyPairSync } from 'node:crypto';
import { Gudang } from '../scripts/lisensi/manager/brankas';
import { buatAplikasi, DIAM_MS } from '../scripts/lisensi/manager/aplikasi';
import { periksaKunci } from '../lib/lisensi/server';
import { menuBoleh } from '../lib/lisensi/inti';
import { berkasMasuk } from '../scripts/master/inti.mjs';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, ket = '') => {
  if (syarat) { lulus++; console.log(`  ok    ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}${ket ? ` — ${ket}` : ''}`); }
};
type Hasil = { status: number; isi: Record<string, any> | null; teks: string; headers: http.IncomingHttpHeaders };

const folder = mkdtempSync(path.join(os.tmpdir(), 'lm-uji-'));
const pasangan = generateKeyPairSync('ed25519');
const lain = generateKeyPairSync('ed25519');
const privatB64 = (k: typeof pasangan) => k.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
let jam = Date.parse('2026-12-18T03:00:00Z');
let pindahGagal = false;
const gudang = new Gudang(folder);
const app = buatAplikasi({
  gudang, html: '<script nonce="__NONCE__"></script>', port: 0, aset: { 'logo.png': Buffer.from('PNG'), 'jakarta.woff2': Buffer.from('FONT') }, publik: pasangan.publicKey, kdf: { n: 2 ** 10, r: 8, p: 1 }, sekarang: () => jam,
  padaPindahPort: async () => { if (pindahGagal) throw new Error('EADDRINUSE'); },
});
const server = http.createServer((q, r) => { void app.tangani(q, r); });

function minta(metode: string, jalur: string, isi?: unknown, hdr: Record<string, string> = {}): Promise<Hasil> {
  const port = app.port;
  const data = isi === undefined ? undefined : JSON.stringify(isi);
  return new Promise(selesai => {
    const r = http.request({
      host: '127.0.0.1', port: (server.address() as { port: number }).port, method: metode, path: jalur,
      headers: { host: `127.0.0.1:${port}`, ...(data ? { 'content-type': 'application/json', 'x-lm': '1', origin: `http://127.0.0.1:${port}` } : {}), ...hdr },
    }, res => {
      let b = '';
      res.on('data', d => { b += d; });
      res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch { } selesai({ status: res.statusCode ?? 0, isi: j, teks: b, headers: res.headers }); });
    });
    if (data) r.write(data);
    r.end();
  });
}
const auth = (t: string) => ({ authorization: `Bearer ${t}` });

(async () => {
  await new Promise<void>(ok => server.listen(0, '127.0.0.1', ok));
  app.port = (server.address() as { port: number }).port;

  console.log('Pemasangan pertama');
  cek('belum terpasang', (await minta('GET', '/api/keadaan')).isi?.terpasang === false);
  const dasar = { pengguna: 'pemilik', sandi: 'RahasiaKuat2026', ulang: 'RahasiaKuat2026' };
  cek('kunci privat yang bukan pasangan platform ditolak', /bukan pasangan/.test((await minta('POST', '/api/pasang', { ...dasar, privat: privatB64(lain) })).isi?.galat ?? ''));
  cek('password lemah ditolak', (await minta('POST', '/api/pasang', { ...dasar, sandi: 'pendek1', ulang: 'pendek1', privat: privatB64(pasangan) })).status === 400);
  const pasang = await minta('POST', '/api/pasang', { ...dasar, privat: privatB64(pasangan) });
  let token = pasang.isi?.token as string;
  cek('pasang berhasil & langsung masuk', pasang.status === 200 && /^[a-f0-9]{64}$/.test(token));
  const brankas = readFileSync(path.join(folder, 'brankas.json'), 'utf8');
  cek('kunci privat tidak tersimpan polos di disk', !brankas.includes(privatB64(pasangan)) && !brankas.includes(privatB64(pasangan).slice(20, 60)));
  cek('pasang ulang ditolak', (await minta('POST', '/api/pasang', { ...dasar, privat: privatB64(pasangan) })).status === 409);

  console.log('\nPengamanan server lokal');
  const halaman = await minta('GET', '/');
  const csp = String(halaman.headers['content-security-policy'] ?? '');
  const nonce = /nonce-([^']+)'/.exec(csp)?.[1] ?? '';
  cek('halaman memakai CSP ber-nonce', !!nonce && halaman.teks.includes(`nonce="${nonce}"`) && !halaman.teks.includes('__NONCE__'));
  cek('Host asing ditolak (DNS rebinding)', (await minta('GET', '/api/keadaan', undefined, { host: `jahat.com:${app.port}` })).status === 421);
  cek('POST dari situs lain ditolak', (await minta('POST', '/api/masuk', dasar, { origin: 'http://jahat.com' })).status === 403);
  cek('POST tanpa header aplikasi ditolak', (await minta('POST', '/api/masuk', dasar, { 'x-lm': '0' })).status === 403);
  const logo = await minta('GET', '/aset/logo.png');
  cek('logo & font cover ikut disajikan', logo.status === 200 && logo.headers['content-type'] === 'image/png' && /font-src 'self'/.test(csp));
  cek('aset tak terdaftar / jalur ../ ditolak', (await minta('GET', '/aset/../brankas.json')).status === 404 && (await minta('GET', '/aset/brankas.json')).status === 404
    && (await minta('GET', '/aset/constructor')).status === 404);
  cek('tanpa token tidak bisa menerbitkan', (await minta('POST', '/api/terbitkan', { pelanggan: 'X' })).status === 401);

  console.log('\nMenerbitkan lisensi');
  const terbit = await minta('POST', '/api/terbitkan', {
    pelanggan: 'PT Uji Coba', edisi: 'professional', domain: ['wm.uji.com'], masa: { satuan: 'tahun', jumlah: 2 }, catatan: 'INV-01',
    modul: ['ticket-troubleshooting', 'reminder-schedule', 'daily-report', 'unit-movement', 'project-progress', 'summary-project', 'request-design-project', 'form-bast', 'tech-note', 'tools-team'],
  }, auth(token));
  const kunci = terbit.isi?.kunci as string;
  const st = periksaKunci(kunci ?? '', 'wm.uji.com', jam, pasangan.publicKey);
  cek('kunci terbit & sah untuk domainnya', terbit.status === 200 && st.sah, JSON.stringify(terbit.isi));
  cek('masa 2 tahun dihitung benar', terbit.isi?.klaim?.kedaluwarsa === '2028-12-17');
  cek('menu custom: AV Tools ikut, KPI tidak', menuBoleh('tools-team', st) && !menuBoleh('kpi-team', st) && !menuBoleh('picket-showroom', st));
  cek('menu tidak dikenal ditolak', (await minta('POST', '/api/terbitkan', { pelanggan: 'PT X', edisi: 'lite', modul: ['picket-showroom'] }, auth(token))).status === 400);
  const keadaanAv = (await minta('GET', '/api/keadaan', undefined, auth(token))).isi;
  cek('daftar alat AV & bawaannya dikirim ke tampilan', keadaanAv?.fiturAv?.length === 8 && keadaanAv?.fiturAvBawaan?.join() === '3d,av,sld,cekbarang,pustaka'
    && keadaanAv.fiturAv.filter((f: { kuncian: boolean }) => f.kuncian).length === 3);
  const terbitAv = await minta('POST', '/api/terbitkan', { pelanggan: 'PT AV', edisi: 'enterprise', masa: { satuan: 'tahun', jumlah: 1 }, fiturAv: ['sld', 'immersive'] }, auth(token));
  const stAv = periksaKunci(terbitAv.isi?.kunci ?? '', 'apa.saja', jam, pasangan.publicKey);
  cek('alat AV yang dicentang masuk kunci', terbitAv.status === 200 && stAv.sah && stAv.fiturAv?.join() === 'immersive,sld');
  cek('alat AV kosong ditolak', (await minta('POST', '/api/terbitkan', { pelanggan: 'PT AV', edisi: 'enterprise', masa: null, fiturAv: [] }, auth(token))).status === 400);
  const html = readFileSync('scripts/lisensi/manager/tampilan.html', 'utf8');
  cek('tampilan: centang alat AV muncul saat menu AV Solution Tools dicentang & ikut diterbitkan', /id="daftarFiturAv"/.test(html)
    && /avDicentang\(\) \? \{ fiturAv: fiturDipilih\(\) \}/.test(html) && /gambarFiturAv\(x\.fiturAv\)/.test(html));
  cek('demo tanpa masa ditolak', (await minta('POST', '/api/terbitkan', { pelanggan: 'PT X', edisi: 'lite', demo: true, masa: null }, auth(token))).status === 400);
  const riwayatDisk = readFileSync(path.join(folder, 'riwayat.json'), 'utf8');
  cek('riwayat terenkripsi di disk', !riwayatDisk.includes('PT Uji Coba') && !riwayatDisk.includes('WM1.'));
  cek('riwayat terbaca setelah masuk', (await minta('GET', '/api/riwayat', undefined, auth(token))).isi?.data?.length === 2);

  console.log('\nEkspor, impor & periksa');
  await minta('POST', '/api/terbitkan', { pelanggan: '=HYPERLINK("x")', edisi: 'lite', masa: { satuan: 'hari', jumlah: 30 } }, auth(token));
  const csv = await minta('GET', '/api/riwayat/unduh?format=csv', undefined, auth(token));
  cek('CSV aman dari formula Excel', csv.teks.includes(`"'=HYPERLINK(""x"")"`) && /attachment/.test(String(csv.headers['content-disposition'])));
  const palsu = `${kunci.slice(0, -6)}AAAAAA`;
  const impor = await minta('POST', '/api/riwayat/impor', { data: [{ id: 'x', kunci: palsu, pelanggan: 'Palsu' }, { kunci }] }, auth(token));
  cek('impor menolak kunci palsu & melewati duplikat', impor.isi?.ditambah === 0 && impor.isi?.ditolak === 1);
  cek('periksa: kunci diubah = tidak asli', (await minta('POST', '/api/periksa', { kunci: palsu }, auth(token))).isi?.asli === false);
  cek('periksa: domain lain ditolak', (await minta('POST', '/api/periksa', { kunci, domain: 'lain.com' }, auth(token))).isi?.alasan === 'domain');

  console.log('\nLogin & penguncian');
  await minta('POST', '/api/keluar', {}, auth(token));
  cek('setelah keluar token tidak berlaku', (await minta('GET', '/api/riwayat', undefined, auth(token))).status === 401);
  for (let i = 0; i < 4; i++) await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: 'salah-salah-1' });
  const kelima = await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: 'salah-salah-1' });
  cek('5x salah password = terkunci sementara', (kelima.isi?.tunggu ?? 0) > 0);
  cek('saat terkunci password benar pun ditolak', (await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: dasar.sandi })).status === 429);
  jam += 31_000;
  const masuk = await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: dasar.sandi });
  token = masuk.isi?.token;
  cek('setelah jeda, password benar bisa masuk', masuk.status === 200 && !!token);
  cek('nama pengguna salah ditolak', (await minta('POST', '/api/masuk', { pengguna: 'admin', sandi: dasar.sandi })).status === 401);
  jam += DIAM_MS + 1000;
  cek('sesi terkunci otomatis setelah tidak dipakai', (await minta('GET', '/api/riwayat', undefined, auth(token))).status === 401);
  token = (await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: dasar.sandi })).isi?.token;

  console.log('\nPassword & port');
  cek('ganti password: password lama harus benar', (await minta('POST', '/api/sandi', { lama: 'keliru-123456', baru: 'BaruSekali2027', ulang: 'BaruSekali2027' }, auth(token))).status === 400);
  cek('ganti password berhasil', (await minta('POST', '/api/sandi', { lama: dasar.sandi, baru: 'BaruSekali2027', ulang: 'BaruSekali2027' }, auth(token))).status === 200);
  cek('riwayat tetap terbaca setelah enkripsi ulang', (await minta('GET', '/api/riwayat', undefined, auth(token))).isi?.data?.length === 3);
  cek('password lama tidak berlaku lagi', (await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: dasar.sandi })).status === 401);
  token = (await minta('POST', '/api/masuk', { pengguna: 'pemilik', sandi: 'BaruSekali2027' })).isi?.token;
  cek('port di luar 1024-65535 ditolak', (await minta('POST', '/api/port', { port: 80 }, auth(token))).status === 400);
  pindahGagal = true;
  cek('port yang dipakai aplikasi lain ditolak', (await minta('POST', '/api/port', { port: 8811 }, auth(token))).status === 409);
  pindahGagal = false;
  const lamaPort = app.port;
  const pindah = await minta('POST', '/api/port', { port: 8812 }, auth(token));
  cek('port baru disimpan untuk dibuka berikutnya', pindah.status === 200 && gudang.pengaturan().port === 8812 && app.port === 8812, JSON.stringify(pindah.isi));
  app.port = lamaPort;

  console.log('\nPaket & kode');
  const utama = readFileSync('scripts/lisensi/manager/utama.ts', 'utf8');
  cek('server hanya mendengar 127.0.0.1', /server\.listen\(port, '127\.0\.0\.1'\)/.test(utama) && !/0\.0\.0\.0/.test(utama));
  cek('tampilan ikut di dalam .exe', /sea\.getAsset\('tampilan\.html'/.test(utama) && /'tampilan\.html': 'tampilan\.html'/.test(readFileSync('scripts/lisensi/manager/bangun-exe.mjs', 'utf8')));
  const daftarAset = JSON.parse(readFileSync('scripts/lisensi/manager/aset.json', 'utf8')) as Record<string, string>;
  cek('logo, gedung & font cover login tersedia', ['logo.png', 'gedung.webp', 'jakarta.woff2'].every(n => existsSync(daftarAset[n] ?? '-')));
  const tampilan = readFileSync('scripts/lisensi/manager/tampilan.html', 'utf8');
  cek('cover login & tema Matte seperti platform', /class="cover/.test(tampilan) && /\/aset\/gedung\.webp/.test(tampilan) && /class="kerangka/.test(tampilan) && !/prefers-color-scheme: dark/.test(tampilan));
  cek('License Manager versi HTML sudah diganti .exe', !existsSync('scripts/lisensi/License-Manager-WM.html'));
  cek('License Manager tidak ikut file master pelanggan', !berkasMasuk('scripts/lisensi/manager/aplikasi.ts') && !berkasMasuk('scripts/lisensi/manager/tampilan.html'));

  server.close();
  rmSync(folder, { recursive: true, force: true });
  console.log(`\n${gagal ? 'ADA GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
})();
