import { useEffect, useState, type CSSProperties } from 'react';
import { supabase } from '../supabase/klien';
import { type Merek, MEREK_BAWAAN, FIELD_LOGIN, KUNCI_MEREK, KUNCI_DIVISI } from './bawaan';
import { hexAtau } from './login';
import { KUNCI_NAMA_MENU, type NamaMenu, rapikanNamaMenu } from './nama-menu';
import { buangTeksUsang, KUNCI_VERSI_TEKS, VERSI_TEKS } from './teks-usang';
export { type Merek, MEREK_BAWAAN, FIELD_LOGIN, KUNCI_MEREK, KUNCI_DIVISI };

export const DIVISI_BAWAAN: string[] = [
  'IVP', 'MVI', 'MLDS', 'HAVS', 'Enterprise', 'DEC', 'ICS', 'POJ', 'VOJ', 'LOCOS',
  'VISIONMEDIA', 'UMP', 'BISOL', 'KIMS', 'IDC', 'IOCMEDAN', 'IOCPekanbaru',
  'IOCBandung', 'IOCJATENG', 'IOCSEMARANG', 'POSSurabaya', 'IOCSurabaya',
  'IOCBali', 'SGP', 'SGP 1', 'SGP 2', 'OSS',
];

export interface BarisPengaturan { key: string; value: unknown }

const SIMPAN_MEREK = 'ivp_merek';
const SIMPAN_DIVISI = 'ivp_divisi';
const SIMPAN_NAMA_MENU = 'ivp_nama_menu';

function bacaSimpanan<T>(kunci: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const mentah = window.sessionStorage.getItem(kunci);
    return mentah ? (JSON.parse(mentah) as T) : null;
  } catch { return null; }
}

function tulisSimpanan(kunci: string, nilai: unknown): void {
  if (typeof window === 'undefined') return;
  try { window.sessionStorage.setItem(kunci, JSON.stringify(nilai)); } catch {  }
}

let merekSekarang: Merek = { ...MEREK_BAWAAN, ...(bacaSimpanan<Partial<Merek>>(SIMPAN_MEREK) ?? {}) };
if (typeof document !== 'undefined') {
  queueMicrotask(() => tulisWarnaKeCSS());
}
let divisiSekarang: string[] = bacaSimpanan<string[]>(SIMPAN_DIVISI) ?? DIVISI_BAWAAN;
let namaMenuSekarang: NamaMenu = rapikanNamaMenu(bacaSimpanan(SIMPAN_NAMA_MENU));
let sudahDitanam = false;
if (typeof window !== 'undefined' && document.documentElement.dataset.merek !== 'server' && bacaSimpanan(SIMPAN_MEREK) === null) {
  queueMicrotask(() => { void muatMerek(); });
}

export function merek(): Merek { return merekSekarang; }

export function divisiSales(): string[] { return divisiSekarang; }

export function namaMenu(): NamaMenu { return namaMenuSekarang; }

function pasangNamaMenu(baru: NamaMenu): void {
  namaMenuSekarang = baru;
  tulisSimpanan(SIMPAN_NAMA_MENU, baru);
  beriTahuPendengar();
}

function uraikan(nilai: unknown): unknown {
  if (nilai === null || nilai === undefined || nilai === '') return null;
  if (typeof nilai === 'object') return nilai;
  if (typeof nilai !== 'string') return null;
  try { return JSON.parse(nilai); } catch { return null; }
}

let pemuatan: Promise<void> | null = null;

export function tanamPengaturanAwal(baris: BarisPengaturan[] | null): void {
  if (!baris) { if (typeof window === 'undefined') sudahDitanam = false; return; }
  const isi = (kunci: string) => uraikan(baris.find(b => b.key === kunci)?.value);
  merekSekarang = { ...MEREK_BAWAAN, ...bersihkanMerek((isi(KUNCI_MEREK) ?? {}) as Partial<Merek>) };
  const divisi = rapikanDivisi(isi(KUNCI_DIVISI));
  divisiSekarang = divisi.length > 0 ? divisi : DIVISI_BAWAAN;
  namaMenuSekarang = rapikanNamaMenu(isi(KUNCI_NAMA_MENU));
  sudahDitanam = true;
}

export function simpanPengaturanAwal(): void {
  tulisSimpanan(SIMPAN_MEREK, merekSekarang);
  tulisSimpanan(SIMPAN_DIVISI, divisiSekarang);
  tulisSimpanan(SIMPAN_NAMA_MENU, namaMenuSekarang);
  tulisWarnaKeCSS();
}

export function muatMerek(): Promise<void> {
  if (pemuatan) return pemuatan;
  pemuatan = (async () => {
    try {
      const { data } = await supabase
        .from('app_settings').select('key, value')
        .in('key', [KUNCI_MEREK, KUNCI_DIVISI, KUNCI_NAMA_MENU]);
      const barisNama = (data ?? []).find(b => (b as { key: string }).key === KUNCI_NAMA_MENU) as { value: unknown } | undefined;
      const namaBaru = rapikanNamaMenu(uraikan(barisNama?.value));
      if (data && JSON.stringify(namaBaru) !== JSON.stringify(namaMenuSekarang)) pasangNamaMenu(namaBaru);
      for (const baris of (data ?? []) as { key: string; value: unknown }[]) {
        const isi = uraikan(baris.value);
        if (isi === null) continue;
        if (baris.key === KUNCI_MEREK) {
          const merekBaru = { ...MEREK_BAWAAN, ...bersihkanMerek(isi as Partial<Merek>) };
          if (JSON.stringify(merekBaru) !== JSON.stringify(merekSekarang)) merekSekarang = merekBaru;
          tulisSimpanan(SIMPAN_MEREK, merekSekarang);
          tulisWarnaKeCSS();
          beriTahuPendengar();
        } else if (baris.key === KUNCI_DIVISI) {
          const bersih = rapikanDivisi(isi);
          if (bersih.length > 0) {
            divisiSekarang = bersih;
            tulisSimpanan(SIMPAN_DIVISI, bersih);
            beriTahuPendengar();
          }
        }
      }
    } catch {  }
  })();
  return pemuatan;
}

export function muatUlangMerek(): Promise<void> { pemuatan = null; return muatMerek(); }

function bersihkanMerek(tersimpan: Partial<Merek>): Partial<Merek> {
  const isi = buangTeksUsang(tersimpan);
  const hasil: Partial<Merek> = {};
  for (const kunci of Object.keys(MEREK_BAWAAN) as (keyof Merek)[]) {
    const nilai = isi[kunci];
    if (typeof nilai === 'string' && nilai.trim() !== '') hasil[kunci] = nilai.trim();
  }
  return hasil;
}

export function warnaTembus(hex: string, alfa: number): string {
  const cocok = /^#([0-9a-f]{6})$/i.exec((hex ?? '').trim());
  if (!cocok) return hex;
  const n = parseInt(cocok[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
}

export function latarDasbor(m: Merek): CSSProperties {
  return m.latarDasbor === 'gambar'
    ? { backgroundImage: `url(${m.gambarLatarDasbor})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: 'var(--halaman)' };
}

export function rapikanDivisi(isi: unknown): string[] {
  if (!Array.isArray(isi)) return [];
  const terlihat = new Set<string>();
  const hasil: string[] = [];
  for (const x of isi) {
    if (typeof x !== 'string') continue;
    const nilai = x.trim();
    if (!nilai) continue;
    const kunci = nilai.toLowerCase();
    if (terlihat.has(kunci)) continue;
    terlihat.add(kunci);
    hasil.push(nilai);
  }
  return hasil;
}

export async function simpanMerek(baru: Merek): Promise<{ error: string | null }> {
  const ringkas: Partial<Merek> = {};
  const selaluDisimpan = new Set<string>(FIELD_LOGIN);
  for (const kunci of Object.keys(MEREK_BAWAAN) as (keyof Merek)[]) {
    const nilai = (baru[kunci] ?? '').trim() || (selaluDisimpan.has(kunci) ? MEREK_BAWAAN[kunci] : '');
    if (nilai && (nilai !== MEREK_BAWAAN[kunci] || selaluDisimpan.has(kunci))) ringkas[kunci] = nilai;
  }
  const { error } = await supabase.from('app_settings')
    .upsert({ key: KUNCI_MEREK, value: JSON.stringify({ ...ringkas, [KUNCI_VERSI_TEKS]: VERSI_TEKS }) }, { onConflict: 'key' });
  if (error) return { error: error.message };
  merekSekarang = { ...MEREK_BAWAAN, ...ringkas };
  tulisSimpanan(SIMPAN_MEREK, merekSekarang);
  tulisWarnaKeCSS();
  beriTahuPendengar();
  return { error: null };
}

export async function simpanNamaMenu(baru: NamaMenu): Promise<{ error: string | null }> {
  const bersih = rapikanNamaMenu(baru);
  const { error } = await supabase.from('app_settings')
    .upsert({ key: KUNCI_NAMA_MENU, value: JSON.stringify(bersih) }, { onConflict: 'key' });
  if (error) return { error: error.message };
  pasangNamaMenu(bersih);
  return { error: null };
}

export async function simpanDivisi(baru: string[]): Promise<{ error: string | null }> {
  const bersih = rapikanDivisi(baru);
  if (bersih.length === 0) return { error: 'Daftar divisi tidak boleh kosong.' };
  const { error } = await supabase.from('app_settings')
    .upsert({ key: KUNCI_DIVISI, value: JSON.stringify(bersih) }, { onConflict: 'key' });
  if (error) return { error: error.message };
  divisiSekarang = bersih;
  tulisSimpanan(SIMPAN_DIVISI, bersih);
  beriTahuPendengar();
  return { error: null };
}

export async function divisiTerpakai(): Promise<Record<string, number>> {
  const { data } = await supabase.from('users').select('sales_division');
  const hitung: Record<string, number> = {};
  for (const b of (data ?? []) as { sales_division: string | null }[]) {
    const d = (b.sales_division ?? '').trim();
    if (d) hitung[d] = (hitung[d] ?? 0) + 1;
  }
  return hitung;
}

export type JenisBerkasMerek = 'logo' | 'latarDasbor' | 'latarMatte' | 'gambarLogin';

const BUCKET_MEREK = 'merek-files';
const BUCKET_CADANGAN = 'project-files';

const BATAS_LOGO = 2 * 1024 * 1024;
const BATAS_LATAR = 8 * 1024 * 1024;

export async function unggahBerkasMerek(
  berkas: File,
  jenis: JenisBerkasMerek,
): Promise<{ url: string | null; error: string | null }> {
  if (!berkas.type.startsWith('image/')) {
    return { url: null, error: 'Berkasnya harus gambar (PNG, JPG, SVG, atau WebP).' };
  }
  const batas = jenis === 'logo' ? BATAS_LOGO : BATAS_LATAR;
  if (berkas.size > batas) {
    return { url: null, error: `Ukurannya ${(berkas.size / 1048576).toFixed(1)}MB, batasnya ${batas / 1048576}MB.` };
  }

  let siap = berkas;
  if (jenis !== 'logo') {
    try {
      const { compressImage } = await import('../dokumen/kompres-gambar');
      siap = await compressImage(berkas, { maxDim: 2400, quality: 0.82, transparan: jenis === 'gambarLogin' });
    } catch {  }
  }

  const ext = (siap.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const nama = `merek/${jenis}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  for (const bucket of [BUCKET_MEREK, BUCKET_CADANGAN]) {
    const { error } = await supabase.storage.from(bucket)
      .upload(nama, siap, { cacheControl: '31536000', upsert: false, contentType: siap.type });
    if (!error) {
      return { url: supabase.storage.from(bucket).getPublicUrl(nama).data.publicUrl, error: null };
    }
    const pesan = (error.message || '').toLowerCase();
    if (!pesan.includes('not found') && !pesan.includes('bucket')) {
      return { url: null, error: error.message };
    }
  }
  return { url: null, error: 'Tidak ada bucket penyimpanan yang bisa dipakai. Jalankan sql/fitur/pengaturan-merek.sql.' };
}

export function tulisWarnaKeCSS(m: Merek = merekSekarang): void {
  if (typeof document === 'undefined') return;
  const akar = document.documentElement;
  akar.style.setProperty('--merek-utama', m.warnaUtama);
  akar.style.setProperty('--merek-utama-2', m.warnaUtama2);
  akar.style.setProperty('--merek-aksen', m.warnaAksen);
  const tema = /^#[0-9a-f]{6}$/i.test(m.warnaTema ?? '') ? m.warnaTema : MEREK_BAWAAN.warnaTema;
  const n = parseInt(tema.slice(1), 16);
  akar.style.setProperty('--merek-tema', tema);
  akar.style.setProperty('--merek-tema-rgb', `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`);
  akar.style.setProperty('--merek-utama-tembus', warnaTembus(m.warnaUtama, 0.1));
  if (m.latarDasbor === 'gambar' && m.gambarLatarDasbor) {
    akar.style.setProperty('--latar-halaman',
      `var(--halaman) url("${m.gambarLatarDasbor.replace(/"/g, '%22')}") center / cover no-repeat fixed`);
  } else {
    akar.style.removeProperty('--latar-halaman');
  }
  tulisLatarLoginKeCSS(m);
  tulisGayaKeCSS(m);
}

function tulisLatarLoginKeCSS(m: Merek): void {
  const akar = document.documentElement;
  const warna = { '--login-latar-1': 'warnaLatar1Login', '--login-latar-2': 'warnaLatar2Login', '--login-latar-3': 'warnaLatar3Login',
    '--login-latar-4': 'warnaLatar4Login', '--login-latar-5': 'warnaLatar5Login', '--login-tirai': 'warnaTiraiLogin' } as const;
  for (const [variabel, kunci] of Object.entries(warna)) akar.style.setProperty(variabel, hexAtau(m[kunci], MEREK_BAWAAN[kunci]));
}

const KUNCI_GAYA_BAWAAN = 'wm-gaya-bawaan';

function tulisGayaKeCSS(m: Merek): void {
  const akar = document.documentElement;
  akar.style.setProperty('--merek-kartu-glass', hexAtau(m.warnaKartuGlass, MEREK_BAWAAN.warnaKartuGlass));
  akar.style.setProperty('--merek-matte', hexAtau(m.warnaMatte, MEREK_BAWAAN.warnaMatte));
  akar.style.setProperty('--merek-bingkai-matte', hexAtau(m.warnaBingkaiMatte, MEREK_BAWAAN.warnaBingkaiMatte));
  const bergambar = m.latarMatte === 'gambar' && !!m.gambarLatarMatte;
  if (bergambar) akar.style.setProperty('--latar-matte-gambar', `url("${m.gambarLatarMatte.replace(/"/g, '%22')}")`);
  else akar.style.removeProperty('--latar-matte-gambar');
  akar.classList.toggle('matte-bergambar', bergambar);

  const gaya = m.gayaBawaan === 'matte' ? 'matte' : 'glass';
  let berubah = false;
  try {
    berubah = localStorage.getItem(KUNCI_GAYA_BAWAAN) !== gaya;
    localStorage.setItem(KUNCI_GAYA_BAWAAN, gaya);
  } catch {  }
  if (berubah) window.dispatchEvent(new Event(KUNCI_GAYA_BAWAAN));
}

const pendengar = new Set<() => void>();

function beriTahuPendengar(): void { for (const f of pendengar) f(); }

function usePengaturan<T>(ambil: () => T): T {
  const [nilai, setNilai] = useState<T>(ambil);
  useEffect(() => {
    const segarkan = () => setNilai(ambil());
    pendengar.add(segarkan);
    void muatMerek().then(segarkan);
    return () => { pendengar.delete(segarkan); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return nilai;
}

export function useMerek(): Merek { return usePengaturan(merek); }

export function useDivisiSales(): string[] { return usePengaturan(divisiSales); }

export function useNamaMenu(): NamaMenu { return usePengaturan(namaMenu); }

export function useMerekSiap(batasMs = 1500): boolean {
  const [siap, setSiap] = useState(() => sudahDitanam || bacaSimpanan(SIMPAN_MEREK) !== null);
  useEffect(() => {
    if (siap) return;
    let batal = false;
    const tandai = () => { if (!batal) setSiap(true); };
    const jeda = window.setTimeout(tandai, batasMs);
    void muatMerek().then(tandai);
    return () => { batal = true; window.clearTimeout(jeda); };
  }, [siap, batasMs]);
  return siap;
}
