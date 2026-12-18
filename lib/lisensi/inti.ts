import { type Edisi, FITUR_AV_BAWAAN, fiturAvJalur, KUNCI_FITUR_AV, KUNCI_PEMILIK, MODUL, MODUL_AV, modulAktif, modulBawaanEdisi, modulJalur, rapikanEdisi } from './edisi';
import { MODUL_PAKET } from './paket';

export type { Edisi } from './edisi';

export interface KlaimLisensi {
  v: 1;
  id: string;
  pelanggan: string;
  edisi: Edisi;
  domain: string[];
  terbit: string;
  kedaluwarsa: string | null;
  pemilik?: boolean;
  demo?: boolean;
  modul?: string[];
  fiturAv?: string[];
}

export type AlasanLisensi = 'tidak-ada' | 'format' | 'tanda-tangan' | 'domain' | 'kedaluwarsa' | 'kunci-publik' | 'tidak-terbaca';

export interface StatusLisensi {
  sah: boolean;
  edisi: Edisi | null;
  pemilik: boolean;
  pelanggan: string | null;
  id: string | null;
  domain: string[];
  kedaluwarsa: string | null;
  sisaHari: number | null;
  alasan: AlasanLisensi | null;
  demo: boolean;
  modul: string[] | null;
  fiturAv: string[] | null;
}

export const AWALAN_KUNCI = 'WM1';
export const MENU_PEMILIK = KUNCI_PEMILIK;
export const HARI_PERINGATAN = 14;

export const LABEL_ALASAN: Record<AlasanLisensi, string> = {
  'tidak-ada': 'Kunci lisensi belum dipasang',
  format: 'Kunci lisensi rusak atau terpotong',
  'tanda-tangan': 'Kunci lisensi tidak sah',
  domain: 'Kunci lisensi bukan untuk alamat server ini',
  kedaluwarsa: 'Masa lisensi sudah habis',
  'kunci-publik': 'Platform belum dipasangi kunci publik lisensi',
  'tidak-terbaca': 'Kunci lisensi tersimpan tidak bisa dibaca dari basis data',
};

type InfoEdisi = Pick<StatusLisensi, 'sah' | 'edisi' | 'pemilik'> & { modul?: string[] | null; fiturAv?: string[] | null };

const modulDiizinkan = (kunci: string, s: InfoEdisi) => s.pemilik || (!MENU_PEMILIK.includes(kunci)
  && (!MODUL.some(m => m.kunci === kunci) || (!!s.edisi && modulAktif(s.edisi, s.modul ?? null, MODUL_PAKET).has(kunci))));

export function menuBoleh(kunci: string, s: InfoEdisi | null): boolean {
  if (MENU_PEMILIK.includes(kunci)) return !!s?.sah && s.pemilik;
  if (!s) return true;
  if (!s.sah) return false;
  return modulDiizinkan(kunci, s);
}

export function fiturAvBoleh(kunci: string, s: InfoEdisi | null): boolean {
  if (!s) return true;
  if (!menuBoleh(MODUL_AV, s)) return false;
  return s.pemilik || (s.fiturAv ?? FITUR_AV_BAWAAN).includes(kunci);
}

export function jalurBoleh(path: string, s: InfoEdisi): boolean {
  const m = modulJalur(path);
  if (m && !modulDiizinkan(m.kunci, s)) return false;
  const f = fiturAvJalur(path);
  return !f || fiturAvBoleh(f.kunci, s);
}

const b64url = (b: Uint8Array) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dariB64url = (s: string) => new Uint8Array(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64'));

export function pesanKunci(klaim: KlaimLisensi): string {
  return `${AWALAN_KUNCI}.${b64url(new TextEncoder().encode(JSON.stringify(klaim)))}`;
}

export const susunKunci = (pesan: string, tanda: Uint8Array) => `${pesan}.${b64url(tanda)}`;

const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const POLA_DOMAIN = /^[a-z0-9*.-]{1,253}$/;

const KUNCI_MODUL = new Set(MODUL.map(m => m.kunci));
const modulSah = (x: unknown) => x === undefined || (Array.isArray(x) && x.every(m => typeof m === 'string' && KUNCI_MODUL.has(m)));
const fiturAvSah = (x: unknown) => x === undefined || (Array.isArray(x) && x.every(f => typeof f === 'string' && KUNCI_FITUR_AV.includes(f)));

export function klaimSah(x: unknown): x is KlaimLisensi {
  const k = x as Partial<KlaimLisensi> | null;
  return !!k && k.v === 1 && typeof k.id === 'string' && k.id.length > 0 && typeof k.pelanggan === 'string' && k.pelanggan.trim().length > 0
    && rapikanEdisi(k.edisi) !== null && modulSah(k.modul) && fiturAvSah(k.fiturAv)
    && Array.isArray(k.domain) && k.domain.every(d => typeof d === 'string' && POLA_DOMAIN.test(d))
    && typeof k.terbit === 'string' && (k.kedaluwarsa === null || (typeof k.kedaluwarsa === 'string' && TANGGAL.test(k.kedaluwarsa)))
    && (k.pemilik === undefined || typeof k.pemilik === 'boolean') && (k.demo === undefined || typeof k.demo === 'boolean');
}

export function uraiKunci(teks: string): { klaim: KlaimLisensi; pesan: string; tanda: Uint8Array } | null {
  const bagian = teks.trim().split('.');
  if (bagian.length !== 3 || bagian[0] !== AWALAN_KUNCI) return null;
  try {
    const klaim: unknown = JSON.parse(new TextDecoder().decode(dariB64url(bagian[1])));
    if (!klaimSah(klaim)) return null;
    klaim.edisi = rapikanEdisi(klaim.edisi) as Edisi;
    return { klaim, pesan: `${bagian[0]}.${bagian[1]}`, tanda: dariB64url(bagian[2]) };
  } catch {
    return null;
  }
}

export function hostTanpaPort(host: string): string {
  const h = host.trim().toLowerCase();
  if (h.startsWith('[')) return h.slice(0, h.indexOf(']') + 1);
  return h.split(':')[0];
}

export function cocokDomain(host: string, pola: string): boolean {
  const h = hostTanpaPort(host), p = pola.trim().toLowerCase();
  if (!p.includes('*')) return h === p;
  const re = new RegExp(`^${p.split('*').map(x => x.replace(/[.+?^${}()|[\]\\-]/g, '\\$&')).join('[a-z0-9-]+')}$`);
  return re.test(h);
}

const AKHIR_HARI_WIB = 'T23:59:59+07:00';

export function sisaHariLisensi(kedaluwarsa: string | null, sekarang: number): number | null {
  if (!kedaluwarsa) return null;
  return Math.ceil((Date.parse(`${kedaluwarsa}${AKHIR_HARI_WIB}`) - sekarang) / 86_400_000);
}

export function nilaiKlaim(klaim: KlaimLisensi, host: string, sekarang: number): StatusLisensi {
  const dasar: StatusLisensi = {
    sah: false, edisi: klaim.edisi, pemilik: !!klaim.pemilik, pelanggan: klaim.pelanggan, id: klaim.id, domain: klaim.domain,
    kedaluwarsa: klaim.kedaluwarsa, sisaHari: sisaHariLisensi(klaim.kedaluwarsa, sekarang), alasan: null, demo: !!klaim.demo,
    modul: klaim.modul ?? null, fiturAv: klaim.fiturAv ?? null,
  };
  if (klaim.domain.length && !klaim.domain.some(d => cocokDomain(host, d))) return { ...dasar, alasan: 'domain' };
  if (dasar.sisaHari !== null && Date.parse(`${klaim.kedaluwarsa}${AKHIR_HARI_WIB}`) < sekarang) return { ...dasar, alasan: 'kedaluwarsa' };
  return { ...dasar, sah: true };
}

const STATUS_DASAR = { id: null, domain: [], kedaluwarsa: null, sisaHari: null, demo: false, modul: null, fiturAv: null };

export const statusKosong = (alasan: AlasanLisensi): StatusLisensi => ({
  ...STATUS_DASAR, sah: false, edisi: null, pemilik: false, pelanggan: null, alasan,
});

export const statusServerPemilik = (): StatusLisensi => ({
  ...STATUS_DASAR, sah: true, edisi: 'enterprise', pemilik: true, pelanggan: 'Server pemilik', alasan: null,
});

export interface IsianTerbit {
  pelanggan: string; edisi: Edisi; domain: string[]; kedaluwarsa: string | null; pemilik?: boolean; demo?: boolean; modul?: string[];
  fiturAv?: string[];
}

export type Masa = { satuan: 'tahun' | 'bulan' | 'hari'; jumlah: number } | null;

const tambahBulan = (tgl: string, n: number) => {
  const [y, m, d] = tgl.split('-').map(Number);
  const akhir = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, akhir))).toISOString().slice(0, 10);
};
const tambahHari = (tgl: string, n: number) => new Date(Date.parse(`${tgl}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function hitungKedaluwarsa(hariIni: string, masa: Masa): string | null {
  if (!masa) return null;
  if (masa.satuan === 'hari') return tambahHari(hariIni, masa.jumlah - 1);
  return tambahHari(tambahBulan(hariIni, masa.satuan === 'tahun' ? masa.jumlah * 12 : masa.jumlah), -1);
}

export function periksaIsianTerbit(x: unknown, hariIni: string): { ok: true; isian: IsianTerbit } | { ok: false; galat: string } {
  const a = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const pelanggan = typeof a.pelanggan === 'string' ? a.pelanggan.trim().slice(0, 80) : '';
  if (pelanggan.length < 2) return { ok: false, galat: 'Nama pelanggan minimal 2 huruf.' };
  const edisi = rapikanEdisi(a.edisi);
  if (!edisi) return { ok: false, galat: 'Pilih edisi Lite, Professional, atau Enterprise.' };
  const modul = [...new Set((Array.isArray(a.modul) ? a.modul : []).map(String))];
  if (!modulSah(modul)) return { ok: false, galat: 'Ada menu yang tidak dikenal.' };
  if (Array.isArray(a.modul) && !modul.length) return { ok: false, galat: 'Pilih minimal satu menu.' };
  const domain = (Array.isArray(a.domain) ? a.domain : []).map(d => String(d).trim().toLowerCase()).filter(Boolean);
  if (domain.length > 10) return { ok: false, galat: 'Maksimal 10 domain.' };
  const salah = domain.find(d => !POLA_DOMAIN.test(d) || d.startsWith('http') || d.includes('/'));
  if (salah) return { ok: false, galat: `Domain tidak valid: ${salah}. Tulis tanpa http:// dan tanpa garis miring.` };
  const kedaluwarsa = typeof a.kedaluwarsa === 'string' && a.kedaluwarsa ? a.kedaluwarsa : null;
  if (kedaluwarsa && (!TANGGAL.test(kedaluwarsa) || kedaluwarsa < hariIni)) return { ok: false, galat: 'Tanggal kedaluwarsa harus hari ini atau sesudahnya.' };
  if (a.demo === true && !kedaluwarsa) return { ok: false, galat: 'Lisensi demo wajib punya tanggal berakhir.' };
  const bawaan = modulBawaanEdisi(edisi);
  const custom = modul.length > 0 && (modul.length !== bawaan.length || modul.some(m => !bawaan.includes(m)));
  const urut = MODUL.map(m => m.kunci).filter(k => modul.includes(k));
  const adaAv = (custom ? urut : bawaan).includes(MODUL_AV);
  const fiturAv = Array.isArray(a.fiturAv) ? [...new Set(a.fiturAv.map(String))] : null;
  if (fiturAv && !fiturAvSah(fiturAv)) return { ok: false, galat: 'Ada alat AV Solution Tools yang tidak dikenal.' };
  if (adaAv && fiturAv && !fiturAv.length) return { ok: false, galat: 'Pilih minimal satu alat AV Solution Tools, atau hapus centang menu AV Solution Tools.' };
  const fiturUrut = adaAv && fiturAv ? KUNCI_FITUR_AV.filter(k => fiturAv.includes(k)) : null;
  return {
    ok: true,
    isian: {
      pelanggan, edisi, domain, kedaluwarsa, ...(a.pemilik === true ? { pemilik: true } : {}), ...(a.demo === true ? { demo: true } : {}),
      ...(custom ? { modul: urut } : {}), ...(fiturUrut ? { fiturAv: fiturUrut } : {}),
    },
  };
}
