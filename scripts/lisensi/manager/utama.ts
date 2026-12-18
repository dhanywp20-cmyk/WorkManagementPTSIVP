import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import * as sea from 'node:sea';
import { Gudang, portSah } from './brankas';
import { NAMA_APLIKASI, VERSI, buatAplikasi } from './aplikasi';
import DAFTAR_ASET from './aset.json';

const arg = (n: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const dariExe = (() => { try { return sea.isSea(); } catch { return false; } })();
const folderData = path.resolve(arg('data') ?? (dariExe ? path.join(path.dirname(process.execPath), 'data-license-manager') : 'data-license-manager'));
const html = dariExe ? sea.getAsset('tampilan.html', 'utf8') : readFileSync(path.resolve(arg('tampilan') ?? 'scripts/lisensi/manager/tampilan.html'), 'utf8');
const aset = Object.fromEntries(Object.entries(DAFTAR_ASET as Record<string, string>).map(([nama, berkas]) => {
  try { return [nama, dariExe ? Buffer.from(sea.getAsset(nama)) : readFileSync(path.resolve(berkas))]; } catch { return [nama, null]; }
}).filter((x): x is [string, Buffer] => !!x[1]));
const gudang = new Gudang(folderData);
const url = (port: number) => `http://127.0.0.1:${port}/`;

function bukaBrowser(alamat: string) {
  if (process.argv.includes('--tanpa-browser')) return;
  const [cmd, args] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', alamat]]
    : process.platform === 'darwin' ? ['open', [alamat]] : ['xdg-open', [alamat]];
  try { spawn(cmd as string, args as string[], { detached: true, stdio: 'ignore' }).on('error', () => undefined).unref(); } catch { }
}

function dengar(server: http.Server, port: number) {
  return new Promise<void>((ok, gagal) => {
    const salah = (e: Error) => { server.off('listening', jadi); gagal(e); };
    const jadi = () => { server.off('error', salah); ok(); };
    server.once('error', salah);
    server.once('listening', jadi);
    server.listen(port, '127.0.0.1');
  });
}

function sudahBerjalan(port: number) {
  return new Promise<boolean>(ok => {
    const r = http.get({ host: '127.0.0.1', port, path: '/api/ping', headers: { host: `127.0.0.1:${port}` }, timeout: 1500 }, res => {
      let isi = '';
      res.on('data', d => { isi += d; });
      res.on('end', () => { try { ok(JSON.parse(isi).aplikasi === NAMA_APLIKASI); } catch { ok(false); } });
    });
    r.on('error', () => ok(false));
    r.on('timeout', () => { r.destroy(); ok(false); });
  });
}

async function tanyaPort(lama: number): Promise<number> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    for (;;) {
      const jawab = (await rl.question(`Ketik nomor port lain (1024-65535) lalu Enter [contoh ${lama + 1}]: `)).trim();
      const p = Number(jawab || lama + 1);
      if (portSah(p)) return p;
      console.log('  Port harus angka 1024 sampai 65535.');
    }
  } finally { rl.close(); }
}

async function mulai() {
  const dariArg = arg('port') ? Number(arg('port')) : null;
  if (dariArg !== null && !portSah(dariArg)) { console.error('Port harus angka 1024 sampai 65535.'); process.exit(1); }
  let port = dariArg ?? gudang.pengaturan().port;
  let server: http.Server;
  const app = buatAplikasi({
    gudang, html, port, aset,
    padaTutup: () => { console.log('License Manager ditutup.'); server.close(); process.exit(0); },
    padaPindahPort: async baru => {
      const lain = http.createServer((q, r) => { void app.tangani(q, r); });
      await dengar(lain, baru);
      const lama = server;
      server = lain;
      setTimeout(() => lama.close(), 1500);
      console.log(`Port diganti. License Manager sekarang di ${url(baru)}`);
    },
  });
  server = http.createServer((q, r) => { void app.tangani(q, r); });
  for (;;) {
    try { await dengar(server, port); break; } catch (e) {
      const kode = (e as NodeJS.ErrnoException).code;
      if (kode !== 'EADDRINUSE' && kode !== 'EACCES') throw e;
      if (await sudahBerjalan(port)) {
        console.log(`License Manager sudah berjalan di ${url(port)} - membuka browser.`);
        bukaBrowser(url(port));
        setTimeout(() => process.exit(0), 800);
        return;
      }
      console.log(`\nPort ${port} sedang dipakai aplikasi lain di laptop ini.`);
      port = await tanyaPort(port);
      server = http.createServer((q, r) => { void app.tangani(q, r); });
    }
  }
  app.port = port;
  if (dariArg !== null || gudang.pengaturan().port !== port) gudang.simpanPengaturan({ port });
  console.log([
    '',
    `  License Manager WM ${VERSI}`,
    `  Berjalan di  : ${url(port)}`,
    `  Folder data  : ${folderData}`,
    '',
    '  Biarkan jendela ini terbuka selama dipakai. Tutup jendela ini untuk menghentikan License Manager.',
    '  Ganti port: menu Pengaturan di aplikasi, atau jalankan dengan --port 8800.',
    '',
  ].join('\n'));
  bukaBrowser(url(port));
}

mulai().catch(async e => {
  console.error('\nLicense Manager gagal berjalan:', (e as Error).message);
  process.exitCode = 1;
  if (dariExe && process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    await rl.question('Tekan Enter untuk menutup jendela ini.');
    rl.close();
  }
});
