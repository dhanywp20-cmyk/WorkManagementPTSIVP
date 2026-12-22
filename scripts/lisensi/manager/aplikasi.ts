import type { IncomingMessage, ServerResponse } from 'node:http';
import { createPrivateKey, createPublicKey, randomBytes, sign, timingSafeEqual, verify, type KeyObject } from 'node:crypto';
import { DAFTAR_EDISI, FITUR_AV, FITUR_AV_BAWAAN, MODUL, NAMA_EDISI, modulBawaanEdisi } from '../../../lib/lisensi/edisi';
import { hitungKedaluwarsa, periksaIsianTerbit, uraiKunci, type Masa } from '../../../lib/lisensi/inti';
import { periksaKunci, terbitkanKunci } from '../../../lib/lisensi/server';
import { KUNCI_PUBLIK_LISENSI } from '../../../lib/lisensi/kunci-publik';
import { Gudang, KDF_BAWAAN, buatBrankas, bukaPrivat, kdfBaru, penggunaSah, periksaSandi, portSah, turunkan, type Riwayat } from './brankas';

export const NAMA_APLIKASI = 'license-manager-wm';
export const VERSI = '1.0.0';
export const DIAM_MS = 20 * 60_000;
const MAKS_SESI_MS = 8 * 3_600_000;
const BATAS_ISI = 1024 * 1024, BATAS_IMPOR = 8 * 1024 * 1024;

interface Sesi { token: Buffer; pengguna: string; privat: string; k: Buffer; mulai: number; terakhir: number }
export interface OpsiAplikasi {
  gudang: Gudang; html: string; port: number; aset?: Record<string, Buffer>; publik?: KeyObject; kdf?: typeof KDF_BAWAAN; sekarang?: () => number;
  padaTutup?: () => void; padaPindahPort?: (port: number) => Promise<void>;
}
type Jawab = { status: number; isi?: unknown; teks?: string; jenis?: string; berkas?: string };
class Galat extends Error { constructor(readonly status: number, pesan: string, readonly tambahan: Record<string, unknown> = {}) { super(pesan); } }

const HEADER = {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
const csp = (nonce: string) => `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; style-src-attr 'unsafe-inline'; `
  + "connect-src 'self'; img-src 'self' data: blob:; font-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'";

const hariIniWib = (ms: number) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10);
const teks = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const BATAS_MASA = { tahun: 10, bulan: 120, hari: 3650 } as const;
const JENIS_ASET: Record<string, string> = { png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', svg: 'image/svg+xml' };

function bacaPrivat(isi: string): KeyObject {
  const t = isi.trim();
  if (t.includes('BEGIN')) return createPrivateKey(t);
  return createPrivateKey({ key: Buffer.from(t.replace(/\s+/g, ''), 'base64'), format: 'der', type: 'pkcs8' });
}

function selCsv(v: unknown) {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}

export function buatAplikasi(o: OpsiAplikasi) {
  const sekarang = o.sekarang ?? Date.now;
  const publik = o.publik ?? createPublicKey({ key: Buffer.from(KUNCI_PUBLIK_LISENSI, 'base64'), format: 'der', type: 'spki' });
  let sesi: Sesi | null = null;
  const app = { port: o.port, tangani, keluarSemua: () => { sesi = null; } };

  function sesiDari(req: IncomingMessage): Sesi | null {
    const m = /^Bearer ([a-f0-9]{64})$/.exec(String(req.headers.authorization ?? ''));
    if (!m || !sesi) return null;
    const t = Buffer.from(m[1], 'hex');
    const kini = sekarang();
    if (kini - sesi.terakhir > DIAM_MS || kini - sesi.mulai > MAKS_SESI_MS) { sesi = null; return null; }
    if (!timingSafeEqual(t, sesi.token)) return null;
    sesi.terakhir = kini;
    return sesi;
  }

  function mulaiSesi(pengguna: string, privat: string, k: Buffer) {
    const token = randomBytes(32);
    sesi = { token, pengguna, privat, k, mulai: sekarang(), terakhir: sekarang() };
    return token.toString('hex');
  }

  const tunggu = () => Math.max(0, Math.ceil((o.gudang.statusMasuk().kunciSampai - sekarang()) / 1000));
  function catatGagal() {
    const s = o.gudang.statusMasuk();
    const gagal = s.gagal + 1;
    const kunciSampai = gagal >= 5 ? sekarang() + Math.min(15 * 60_000, 30_000 * 2 ** (gagal - 5)) : 0;
    o.gudang.simpanStatusMasuk({ gagal, kunciSampai });
  }

  const keadaan = (req: IncomingMessage) => ({
    aplikasi: NAMA_APLIKASI, versi: VERSI, terpasang: o.gudang.adaBrankas(), masuk: !!sesiDari(req), pengguna: sesi?.pengguna ?? null,
    port: app.port, folder: o.gudang.folder, tungguMasuk: tunggu(), diamMenit: DIAM_MS / 60_000,
    modul: MODUL.map(m => ({ kunci: m.kunci, nama: m.nama, edisi: m.edisi })),
    edisi: DAFTAR_EDISI.map(e => ({ kunci: e, nama: NAMA_EDISI[e], bawaan: modulBawaanEdisi(e) })),
    fiturAv: FITUR_AV.map(f => ({ kunci: f.kunci, nama: f.nama, ket: f.ket, kuncian: !!f.kuncian })), fiturAvBawaan: FITUR_AV_BAWAAN,
  });

  function pasang(b: Record<string, unknown>) {
    if (o.gudang.adaBrankas()) throw new Galat(409, 'License Manager sudah terpasang. Silakan masuk.');
    if (!penggunaSah(b.pengguna)) throw new Galat(400, 'Nama pengguna 3-32 karakter: huruf kecil, angka, titik, garis bawah, atau strip.');
    const salahSandi = periksaSandi(b.sandi);
    if (salahSandi) throw new Galat(400, salahSandi);
    if (b.sandi !== b.ulang) throw new Galat(400, 'Ulangi password belum sama.');
    let kunciPrivat: KeyObject;
    try { kunciPrivat = bacaPrivat(teks(b.privat, 4000)); } catch { throw new Galat(400, 'Isi kunci privat tidak valid. Pilih file kunci-privat-lisensi.txt.'); }
    if (kunciPrivat.asymmetricKeyType !== 'ed25519') throw new Galat(400, 'Kunci privat harus jenis Ed25519.');
    const uji = Buffer.from(`uji-${randomBytes(8).toString('hex')}`);
    if (!verify(null, uji, publik, sign(null, uji, kunciPrivat))) {
      throw new Galat(400, 'Kunci privat ini bukan pasangan kunci publik platform. Lisensi yang dibuat dengannya akan ditolak.');
    }
    const privat = kunciPrivat.export({ type: 'pkcs8', format: 'der' }).toString('base64');
    const kdf = kdfBaru(o.kdf);
    const k = turunkan(b.sandi as string, kdf);
    o.gudang.simpanBrankas(buatBrankas(b.pengguna as string, privat, k, kdf));
    o.gudang.simpanRiwayat([], k);
    return { token: mulaiSesi(b.pengguna as string, privat, k) };
  }

  function masuk(b: Record<string, unknown>) {
    const sisa = tunggu();
    if (sisa > 0) throw new Galat(429, `Terlalu banyak percobaan. Coba lagi dalam ${sisa} detik.`, { tunggu: sisa });
    const brankas = o.gudang.bacaBrankas();
    if (!brankas) throw new Galat(409, 'License Manager belum terpasang.');
    const k = turunkan(typeof b.sandi === 'string' ? b.sandi.slice(0, 200) : '', brankas.kdf);
    const privat = b.pengguna === brankas.pengguna ? bukaPrivat(brankas, k) : null;
    if (!privat) { catatGagal(); throw new Galat(401, 'Nama pengguna atau password salah.', { tunggu: tunggu() }); }
    o.gudang.simpanStatusMasuk({ gagal: 0, kunciSampai: 0 });
    return { token: mulaiSesi(brankas.pengguna, privat, k) };
  }

  function masaDari(v: unknown): Masa {
    if (!v || typeof v !== 'object') return null;
    const { satuan, jumlah } = v as { satuan?: unknown; jumlah?: unknown };
    if (satuan !== 'tahun' && satuan !== 'bulan' && satuan !== 'hari') throw new Galat(400, 'Masa berlaku tidak dikenal.');
    if (!Number.isInteger(jumlah) || (jumlah as number) < 1 || (jumlah as number) > BATAS_MASA[satuan]) {
      throw new Galat(400, `Jumlah ${satuan} harus 1 sampai ${BATAS_MASA[satuan]}.`);
    }
    return { satuan, jumlah: jumlah as number };
  }

  function terbitkan(s: Sesi, b: Record<string, unknown>) {
    const kini = sekarang(), hariIni = hariIniWib(kini);
    const kedaluwarsa = hitungKedaluwarsa(hariIni, masaDari(b.masa));
    const cek = periksaIsianTerbit({
      pelanggan: b.pelanggan, edisi: b.edisi, domain: b.domain, kedaluwarsa, modul: Array.isArray(b.modul) ? b.modul : undefined, demo: b.demo === true,
      fiturAv: Array.isArray(b.fiturAv) ? b.fiturAv : undefined,
    }, hariIni);
    if (!cek.ok) throw new Galat(400, cek.galat);
    const { kunci, klaim } = terbitkanKunci(cek.isian, s.privat, new Date(kini));
    const contoh = klaim.domain.find(d => !d.includes('*')) ?? 'localhost';
    const hasil = periksaKunci(kunci, contoh, kini, publik);
    if (!hasil.sah) throw new Galat(500, `Kunci gagal diverifikasi (${hasil.alasan}). Kunci tidak disimpan.`);
    const catatan = teks(b.catatan, 120);
    const daftar = o.gudang.bacaRiwayat(s.k);
    const entri: Riwayat = { ...klaim, ...(catatan ? { catatan } : {}), kunci };
    o.gudang.simpanRiwayat([entri, ...daftar], s.k);
    return { kunci, klaim, entri };
  }

  function impor(s: Sesi, b: Record<string, unknown>) {
    if (!Array.isArray(b.data)) throw new Galat(400, 'File backup tidak valid.');
    const ada = o.gudang.bacaRiwayat(s.k), id = new Set(ada.map(x => x.id));
    let ditolak = 0;
    const baru: Riwayat[] = [];
    for (const x of b.data.slice(0, 5000) as Record<string, unknown>[]) {
      const kunci = typeof x?.kunci === 'string' ? x.kunci.trim() : '';
      const urai = uraiKunci(kunci);
      const st = urai && periksaKunci(kunci, urai.klaim.domain.find(d => !d.includes('*')) ?? 'localhost', sekarang(), publik);
      if (!urai || !st || ['format', 'tanda-tangan', 'kunci-publik'].includes(String(st.alasan))) { ditolak++; continue; }
      if (id.has(urai.klaim.id)) continue;
      id.add(urai.klaim.id);
      const catatan = teks(x.catatan, 120);
      baru.push({ ...urai.klaim, ...(catatan ? { catatan } : {}), kunci });
    }
    const semua = [...ada, ...baru].sort((a, c) => String(c.terbit).localeCompare(String(a.terbit)));
    o.gudang.simpanRiwayat(semua, s.k);
    return { ditambah: baru.length, ditolak };
  }

  function unduh(s: Sesi, format: string): Jawab {
    const daftar = o.gudang.bacaRiwayat(s.k), tgl = hariIniWib(sekarang());
    if (format === 'json') return { status: 200, teks: JSON.stringify(daftar, null, 2), jenis: 'application/json', berkas: `riwayat-lisensi-${tgl}.json` };
    const baris = [['Pelanggan', 'Jenis', 'Edisi', 'Menu custom', 'Alat AV', 'Domain', 'Terbit', 'Berakhir', 'Catatan', 'ID', 'Kunci'], ...daftar.map(r => [
      r.pelanggan, r.demo ? 'Demo' : 'Penuh', r.edisi, Array.isArray(r.modul) ? r.modul.join(' ') : '', Array.isArray(r.fiturAv) ? r.fiturAv.join(' ') : '',
      Array.isArray(r.domain) ? r.domain.join(' ') : '',
      String(r.terbit).slice(0, 10), r.kedaluwarsa || 'Seumur hidup', r.catatan ?? '', r.id, r.kunci,
    ])];
    return { status: 200, teks: `﻿${baris.map(b => b.map(selCsv).join(';')).join('\r\n')}`, jenis: 'text/csv; charset=utf-8', berkas: `riwayat-lisensi-${tgl}.csv` };
  }

  function periksa(b: Record<string, unknown>) {
    const kunci = teks(b.kunci, 6000), domain = teks(b.domain, 253).toLowerCase();
    const urai = uraiKunci(kunci);
    const host = domain || urai?.klaim.domain.find(d => !d.includes('*')) || 'localhost';
    const st = periksaKunci(kunci, host, sekarang(), publik);
    const asli = !!urai && !['format', 'tanda-tangan', 'kunci-publik'].includes(String(st.alasan));
    return { sah: st.sah, alasan: st.alasan, asli, klaim: urai?.klaim ?? null, sisaHari: st.sisaHari };
  }

  function gantiSandi(s: Sesi, b: Record<string, unknown>) {
    const brankas = o.gudang.bacaBrankas();
    if (!brankas || !bukaPrivat(brankas, turunkan(typeof b.lama === 'string' ? b.lama.slice(0, 200) : '', brankas.kdf))) throw new Galat(400, 'Password lama salah.');
    const salah = periksaSandi(b.baru);
    if (salah) throw new Galat(400, salah);
    if (b.baru !== b.ulang) throw new Galat(400, 'Ulangi password baru belum sama.');
    const daftar = o.gudang.bacaRiwayat(s.k);
    const kdf = kdfBaru(o.kdf), k = turunkan(b.baru as string, kdf);
    o.gudang.simpanBrankas(buatBrankas(brankas.pengguna, s.privat, k, kdf));
    o.gudang.simpanRiwayat(daftar, k);
    s.k = k;
    return { ok: true };
  }

  async function gantiPort(b: Record<string, unknown>) {
    const port = Number(b.port);
    if (!portSah(port)) throw new Galat(400, 'Port harus angka 1024 sampai 65535.');
    if (port === app.port) throw new Galat(400, 'Itu port yang sedang dipakai.');
    try { await o.padaPindahPort?.(port); } catch { throw new Galat(409, `Port ${port} sedang dipakai aplikasi lain. Pilih angka lain.`); }
    o.gudang.simpanPengaturan({ port });
    app.port = port;
    return { port, url: `http://127.0.0.1:${port}/` };
  }

  async function jalankan(req: IncomingMessage, jalur: string, b: Record<string, unknown>): Promise<Jawab> {
    const metode = req.method ?? 'GET';
    if (metode === 'GET' && jalur === '/api/ping') return { status: 200, isi: { aplikasi: NAMA_APLIKASI, versi: VERSI } };
    if (metode === 'GET' && jalur === '/api/keadaan') return { status: 200, isi: keadaan(req) };
    if (metode === 'POST' && jalur === '/api/pasang') return { status: 200, isi: pasang(b) };
    if (metode === 'POST' && jalur === '/api/masuk') return { status: 200, isi: masuk(b) };
    if (metode === 'POST' && jalur === '/api/keluar') { sesi = null; return { status: 200, isi: { ok: true } }; }
    const s = sesiDari(req);
    if (!s) throw new Galat(401, 'Sesi berakhir. Silakan masuk lagi.');
    if (metode === 'POST' && jalur === '/api/terbitkan') return { status: 200, isi: terbitkan(s, b) };
    if (metode === 'GET' && jalur === '/api/riwayat') return { status: 200, isi: { data: o.gudang.bacaRiwayat(s.k) } };
    if (metode === 'POST' && jalur === '/api/riwayat/impor') return { status: 200, isi: impor(s, b) };
    if (metode === 'GET' && jalur.startsWith('/api/riwayat/unduh')) return unduh(s, new URL(jalur, 'http://x').searchParams.get('format') ?? 'csv');
    if (metode === 'POST' && jalur === '/api/periksa') return { status: 200, isi: periksa(b) };
    if (metode === 'POST' && jalur === '/api/sandi') return { status: 200, isi: gantiSandi(s, b) };
    if (metode === 'POST' && jalur === '/api/port') return { status: 200, isi: await gantiPort(b) };
    if (metode === 'POST' && jalur === '/api/tutup') { sesi = null; setTimeout(() => o.padaTutup?.(), 300); return { status: 200, isi: { ok: true } }; }
    throw new Galat(404, 'Tidak ditemukan.');
  }

  async function bacaIsi(req: IncomingMessage, batas: number): Promise<Record<string, unknown>> {
    const potongan: Buffer[] = [];
    let ukuran = 0;
    for await (const p of req) {
      ukuran += (p as Buffer).length;
      if (ukuran > batas) throw new Galat(413, 'Data terlalu besar.');
      potongan.push(p as Buffer);
    }
    if (!ukuran) return {};
    try { const v = JSON.parse(Buffer.concat(potongan).toString('utf8')); return v && typeof v === 'object' ? v : {}; } catch { throw new Galat(400, 'Data tidak valid.'); }
  }

  async function tangani(req: IncomingMessage, res: ServerResponse) {
    const host = String(req.headers.host ?? '');
    const asal = [`127.0.0.1:${app.port}`, `localhost:${app.port}`];
    if (!asal.includes(host)) { res.writeHead(421, HEADER); res.end('Akses hanya dari laptop ini.'); return; }
    const jalur = (req.url ?? '/').split('#')[0];
    if (req.method === 'GET' && (jalur === '/' || jalur === '/index.html')) {
      const nonce = randomBytes(16).toString('base64');
      res.writeHead(200, { ...HEADER, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': csp(nonce) });
      res.end(o.html.replaceAll('__NONCE__', nonce));
      return;
    }
    const nama = req.method === 'GET' && jalur.startsWith('/aset/') ? jalur.slice(6) : '';
    if (nama) {
      const isi = Object.hasOwn(o.aset ?? {}, nama) ? o.aset?.[nama] : undefined;
      const jenis = JENIS_ASET[nama.split('.').pop() ?? ''];
      if (!isi || !jenis) { res.writeHead(404, HEADER); res.end(); return; }
      res.writeHead(200, { ...HEADER, 'Content-Type': jenis, 'Cache-Control': 'private, max-age=3600' });
      res.end(isi);
      return;
    }
    try {
      if (!jalur.startsWith('/api/')) throw new Galat(404, 'Tidak ditemukan.');
      let isi: Record<string, unknown> = {};
      if (req.method !== 'GET') {
        if (req.method !== 'POST') throw new Galat(405, 'Metode tidak didukung.');
        const origin = String(req.headers.origin ?? '');
        if (!asal.some(a => origin === `http://${a}`) || req.headers['x-lm'] !== '1' || !String(req.headers['content-type'] ?? '').startsWith('application/json')) {
          throw new Galat(403, 'Permintaan ditolak.');
        }
        isi = await bacaIsi(req, jalur === '/api/riwayat/impor' ? BATAS_IMPOR : BATAS_ISI);
      }
      const j = await jalankan(req, jalur, isi);
      if (j.teks !== undefined) {
        res.writeHead(j.status, { ...HEADER, 'Content-Type': j.jenis ?? 'text/plain', ...(j.berkas ? { 'Content-Disposition': `attachment; filename="${j.berkas}"` } : {}) });
        res.end(j.teks);
        return;
      }
      res.writeHead(j.status, { ...HEADER, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(j.isi));
    } catch (e) {
      const g = e instanceof Galat ? e : new Galat(500, 'Terjadi kesalahan di License Manager.');
      if (!(e instanceof Galat)) console.error(e);
      res.writeHead(g.status, { ...HEADER, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ galat: g.message, ...g.tambahan }));
    }
  }

  return app;
}
