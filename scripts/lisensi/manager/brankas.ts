import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export interface Kdf { garam: string; n: number; r: number; p: number }
interface Terkunci { iv: string; tag: string; isi: string }
export interface Brankas { v: 1; pengguna: string; kdf: Kdf; privat: Terkunci; dibuat: string }
export interface Pengaturan { port: number }
export interface StatusMasuk { gagal: number; kunciSampai: number }
export interface Riwayat { id: string; pelanggan: string; kunci: string; terbit: string; [k: string]: unknown }

export const KDF_BAWAAN = { n: 2 ** 17, r: 8, p: 1 };
export const PORT_BAWAAN = 8790;
const AAD_PRIVAT = 'wm-lm/privat/v1', AAD_RIWAYAT = 'wm-lm/riwayat/v1';

export function turunkan(sandi: string, kdf: Kdf): Buffer {
  return scryptSync(sandi.normalize('NFKC'), Buffer.from(kdf.garam, 'base64'), 32, { N: kdf.n, r: kdf.r, p: kdf.p, maxmem: 512 * 1024 * 1024 });
}

export const kdfBaru = (dasar = KDF_BAWAAN): Kdf => ({ garam: randomBytes(16).toString('base64'), ...dasar });

function kunci(teks: string, k: Buffer, aad: string): Terkunci {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', k, iv);
  c.setAAD(Buffer.from(aad));
  const isi = Buffer.concat([c.update(teks, 'utf8'), c.final()]);
  return { iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), isi: isi.toString('base64') };
}

function buka(t: Terkunci, k: Buffer, aad: string): string | null {
  try {
    const d = createDecipheriv('aes-256-gcm', k, Buffer.from(t.iv, 'base64'));
    d.setAAD(Buffer.from(aad));
    d.setAuthTag(Buffer.from(t.tag, 'base64'));
    return Buffer.concat([d.update(Buffer.from(t.isi, 'base64')), d.final()]).toString('utf8');
  } catch { return null; }
}

export function buatBrankas(pengguna: string, privat: string, k: Buffer, kdf: Kdf): Brankas {
  return { v: 1, pengguna, kdf, privat: kunci(privat, k, `${AAD_PRIVAT}/${pengguna}`), dibuat: new Date().toISOString() };
}

export const bukaPrivat = (b: Brankas, k: Buffer) => buka(b.privat, k, `${AAD_PRIVAT}/${b.pengguna}`);

export class Gudang {
  constructor(readonly folder: string) { mkdirSync(folder, { recursive: true }); }

  private jalur(nama: string) { return path.join(this.folder, nama); }

  private tulis(nama: string, isi: unknown) {
    const tujuan = this.jalur(nama), sementara = `${tujuan}.${process.pid}.tmp`;
    writeFileSync(sementara, `${JSON.stringify(isi, null, 2)}\n`, { mode: 0o600 });
    renameSync(sementara, tujuan);
  }

  private baca<T>(nama: string): T | null {
    try { return JSON.parse(readFileSync(this.jalur(nama), 'utf8')) as T; } catch { return null; }
  }

  adaBrankas() { return existsSync(this.jalur('brankas.json')); }
  bacaBrankas() { return this.baca<Brankas>('brankas.json'); }
  simpanBrankas(b: Brankas) { this.tulis('brankas.json', b); }

  pengaturan(): Pengaturan {
    const p = this.baca<Partial<Pengaturan>>('pengaturan.json');
    return { port: portSah(p?.port) ? (p!.port as number) : PORT_BAWAAN };
  }
  simpanPengaturan(p: Pengaturan) { this.tulis('pengaturan.json', p); }

  statusMasuk(): StatusMasuk { return { gagal: 0, kunciSampai: 0, ...(this.baca<StatusMasuk>('status-masuk.json') ?? {}) }; }
  simpanStatusMasuk(s: StatusMasuk) { this.tulis('status-masuk.json', s); }

  bacaRiwayat(k: Buffer): Riwayat[] {
    const t = this.baca<Terkunci>('riwayat.json');
    if (!t) return [];
    const isi = buka(t, k, AAD_RIWAYAT);
    if (isi === null) throw new Error('Riwayat tidak bisa dibuka (berkas rusak atau bukan milik brankas ini).');
    return JSON.parse(isi) as Riwayat[];
  }

  simpanRiwayat(daftar: Riwayat[], k: Buffer) {
    if (existsSync(this.jalur('riwayat.json'))) copyFileSync(this.jalur('riwayat.json'), this.jalur('riwayat.json.bak'));
    this.tulis('riwayat.json', kunci(JSON.stringify(daftar), k, AAD_RIWAYAT));
  }
}

export const portSah = (p: unknown): p is number => Number.isInteger(p) && (p as number) >= 1024 && (p as number) <= 65535;

export function periksaSandi(sandi: unknown): string | null {
  if (typeof sandi !== 'string' || sandi.length < 10) return 'Password minimal 10 karakter.';
  if (!/[a-z]/i.test(sandi) || !/\d/.test(sandi)) return 'Password harus berisi huruf dan angka.';
  if (sandi.length > 200) return 'Password terlalu panjang.';
  return null;
}

export const penggunaSah = (p: unknown): p is string => typeof p === 'string' && /^[a-z0-9._-]{3,32}$/.test(p);
