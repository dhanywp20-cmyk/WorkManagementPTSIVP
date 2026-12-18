import { createPrivateKey, createPublicKey, randomUUID, sign, verify, type KeyObject } from 'node:crypto';
import {
  type IsianTerbit, type KlaimLisensi, nilaiKlaim, pesanKunci, type StatusLisensi, statusKosong, statusServerPemilik, susunKunci, uraiKunci,
} from './inti';
import { modulAktif } from './edisi';
import { MODUL_PAKET } from './paket';
import { KUNCI_PUBLIK_LISENSI } from './kunci-publik';
import { WAJIB_LISENSI } from './mode';

export const KUNCI_SETELAN_LISENSI = 'lisensi';

const kunciDari = (teks: string, jenis: 'publik' | 'privat'): KeyObject => {
  const t = teks.trim();
  if (t.includes('BEGIN')) return jenis === 'publik' ? createPublicKey(t) : createPrivateKey(t);
  const der = Buffer.from(t, 'base64');
  return jenis === 'publik' ? createPublicKey({ key: der, format: 'der', type: 'spki' }) : createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
};

let publikTersimpan: KeyObject | null = null;
function kunciPublik(): KeyObject | null {
  if (publikTersimpan) return publikTersimpan;
  try { publikTersimpan = kunciDari(KUNCI_PUBLIK_LISENSI, 'publik'); } catch { publikTersimpan = null; }
  return publikTersimpan;
}

function klaimTertanda(teks: string, publik: KeyObject | null): KlaimLisensi | 'format' | 'tanda-tangan' | 'kunci-publik' {
  if (!publik) return 'kunci-publik';
  const urai = uraiKunci(teks);
  if (!urai) return 'format';
  let cocok = false;
  try { cocok = verify(null, Buffer.from(urai.pesan), publik, Buffer.from(urai.tanda)); } catch { cocok = false; }
  return cocok ? urai.klaim : 'tanda-tangan';
}

export function periksaKunci(teks: string, host: string, sekarang = Date.now(), publik: KeyObject | null = kunciPublik()): StatusLisensi {
  if (!teks.trim()) return statusKosong('tidak-ada');
  const klaim = klaimTertanda(teks, publik);
  if (typeof klaim === 'string') return statusKosong(klaim);
  return nilaiKlaim(klaim, host, sekarang);
}

type BacaKunci = (() => Promise<string | null>) | null;
let pembacaKunci: BacaKunci = null;
export const pasangPembacaKunci = (f: BacaKunci) => { pembacaKunci = f; lupakanLisensi(); };

async function bacaKunciDb(): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, rahasia = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !rahasia) throw new Error('basis data belum diatur');
  const r = await fetch(`${url}/rest/v1/app_settings?key=eq.${KUNCI_SETELAN_LISENSI}&select=value`, {
    headers: { apikey: rahasia, Authorization: `Bearer ${rahasia}` }, cache: 'no-store', signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const baris = await r.json() as { value?: { kunci?: unknown } | null }[];
  const kunci = baris[0]?.value?.kunci;
  return typeof kunci === 'string' ? kunci : null;
}

const SIMPAN_MS = 60_000;
let tersimpan: { teks: string | null; waktu: number } | null = null;

async function kunciTerpasang(): Promise<string | null | 'galat'> {
  const env = process.env.LISENSI_KUNCI?.trim();
  if (env) return env;
  const sekarang = Date.now();
  if (tersimpan && sekarang - tersimpan.waktu < SIMPAN_MS) return tersimpan.teks;
  try {
    const teks = await (pembacaKunci ?? bacaKunciDb)();
    tersimpan = { teks, waktu: sekarang };
    return teks;
  } catch {
    return tersimpan ? tersimpan.teks : 'galat';
  }
}

export function lupakanLisensi() { tersimpan = null; }

export async function statusLisensi(host: string, wajib = WAJIB_LISENSI): Promise<StatusLisensi> {
  if (!wajib) return statusServerPemilik();
  const teks = await kunciTerpasang();
  if (teks === 'galat') return statusKosong('tidak-terbaca');
  return periksaKunci(teks ?? '', host);
}

export async function fiturAktif(kunci: string, wajib = WAJIB_LISENSI): Promise<boolean> {
  if (!wajib) return true;
  const teks = await kunciTerpasang();
  if (!teks || teks === 'galat') return false;
  const klaim = klaimTertanda(teks, kunciPublik());
  if (typeof klaim === 'string') return false;
  if (klaim.kedaluwarsa && Date.parse(`${klaim.kedaluwarsa}T23:59:59+07:00`) < Date.now()) return false;
  return !!klaim.pemilik || modulAktif(klaim.edisi, klaim.modul ?? null, MODUL_PAKET).has(kunci);
}

export function terbitkanKunci(isian: IsianTerbit, privat: string, sekarang = new Date()): { kunci: string; klaim: KlaimLisensi } {
  const klaim: KlaimLisensi = {
    v: 1, id: randomUUID(), pelanggan: isian.pelanggan, edisi: isian.edisi, domain: isian.domain,
    terbit: sekarang.toISOString(), kedaluwarsa: isian.kedaluwarsa, ...(isian.pemilik ? { pemilik: true } : {}),
    ...(isian.demo ? { demo: true } : {}), ...(isian.modul?.length ? { modul: isian.modul } : {}),
    ...(isian.fiturAv?.length ? { fiturAv: isian.fiturAv } : {}),
  };
  const pesan = pesanKunci(klaim);
  const tanda = sign(null, Buffer.from(pesan), kunciDari(privat, 'privat'));
  return { kunci: susunKunci(pesan, new Uint8Array(tanda)), klaim };
}

export const kunciDariEnv = () => !!process.env.LISENSI_KUNCI?.trim();
