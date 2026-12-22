// Lingkup brand Request Design Project.
//
// Satu divisi Sales External (mis. SGP 2) bisa di-handle dua Sales Internal
// yang mewakili brand berbeda: MVI (House Brand) & IVP (Global Brand).
// Request yang masuk lewat divisi itu hanya boleh terlihat oleh handler
// brand yang bersangkutan, bukan oleh semua handler divisi.

import type { SupabaseClient } from '@supabase/supabase-js';

export type BrandRequest = 'MVI' | 'IVP' | 'BOTH';
type BrandTunggal = 'MVI' | 'IVP';

export interface PetaBrand { ivp_id?: string; sales_division: string; brand_type: string | null }
export interface OrangInternal { id: string; sales_division?: string | null; is_internal_sales?: boolean | null }
export interface BarisBrand {
  id: string;
  sales_division?: string | null;
  brand?: string | null;
  requester_id?: string | null;
  internal_sales_id?: string | null;
  internal_sales_id_2?: string | null;
}

const adalahBrand = (v: unknown): v is BrandTunggal => v === 'MVI' || v === 'IVP';

/**
 * Brand yang diwakili seorang Sales Internal untuk satu divisi.
 * `null` di hasil = mapping lama tanpa brand_type (dianggap semua brand).
 */
export function brandUntukDivisi(peta: PetaBrand[], divisi: string, divisiSendiri?: string | null): Set<BrandTunggal | null> {
  const hasil = new Set<BrandTunggal | null>();
  for (const m of peta) {
    if (m.sales_division !== divisi) continue;
    if (adalahBrand(m.brand_type)) hasil.add(m.brand_type);
    else hasil.add(adalahBrand(divisiSendiri) ? divisiSendiri : null);
  }
  return hasil;
}

/** Brand yang boleh dilihat penonton; mapping lama tanpa brand = semua brand. */
function brandPenonton(peta: PetaBrand[], divisi: string): Set<BrandTunggal | null> {
  const hasil = new Set<BrandTunggal | null>();
  for (const m of peta) {
    if (m.sales_division !== divisi) continue;
    hasil.add(adalahBrand(m.brand_type) ? m.brand_type : null);
  }
  return hasil;
}

/**
 * Brand yang dicatat saat Sales Internal membuat request (untuk dirinya
 * sendiri atau atas nama Sales External di `divisiTujuan`).
 */
export function brandPenginputInternal(petaSaya: PetaBrand[], divisiTujuan: string, divisiSendiri?: string | null): BrandRequest | null {
  const b = brandUntukDivisi(petaSaya, divisiTujuan, divisiSendiri);
  const mvi = b.has('MVI'), ivp = b.has('IVP');
  if (mvi && ivp) return 'BOTH';
  if (mvi) return 'MVI';
  if (ivp) return 'IVP';
  return adalahBrand(divisiSendiri) ? divisiSendiri : null;
}

/**
 * Boleh tidaknya `saya` melihat request yang cocok HANYA karena divisinya
 * termasuk divisi yang saya handle.
 *
 * - Saya reviewer/CC yang tercatat → boleh.
 * - Request punya brand → boleh bila brand itu saya wakili (BOTH = semua).
 * - Request lama tanpa brand yang dibuat Sales Internal lain → boleh hanya
 *   bila brand pembuatnya sama dengan brand saya.
 * - Request lama tanpa brand dari Sales External → boleh (perilaku lama).
 */
export function bolehLihatLewatDivisi(
  r: BarisBrand,
  saya: { id: string; sales_division?: string | null },
  petaSaya: PetaBrand[],
  peminta?: OrangInternal | null,
  petaPeminta: PetaBrand[] = [],
): boolean {
  if (r.internal_sales_id === saya.id || r.internal_sales_id_2 === saya.id || r.requester_id === saya.id) return true;
  const divisi = r.sales_division ?? '';
  const milikSaya = brandPenonton(petaSaya, divisi);
  if (milikSaya.size === 0) return false;
  if (milikSaya.has(null)) return true;
  if (r.brand === 'BOTH') return true;
  if (adalahBrand(r.brand)) return milikSaya.has(r.brand);
  if (!peminta?.is_internal_sales) return true;
  const brandPeminta = brandUntukDivisi(petaPeminta, divisi, peminta.sales_division);
  if (brandPeminta.size === 0 && adalahBrand(peminta.sales_division)) brandPeminta.add(peminta.sales_division);
  if (brandPeminta.size === 0 || brandPeminta.has(null)) return true;
  for (const b of brandPeminta) if (b && milikSaya.has(b)) return true;
  return false;
}

/**
 * Saring baris request yang masuk lewat divisi handle agar sesuai brand.
 * `barisLain` = id baris yang sudah boleh lewat jalur lain (milik sendiri,
 * atas nama, tim) dan tidak perlu dicek brand.
 */
export async function saringBrandDivisi<T extends BarisBrand>(
  db: SupabaseClient,
  saya: { id: string; sales_division?: string | null },
  baris: T[],
  divisiHandle: string[],
  bolehLewatJalurLain: (r: T) => boolean = () => false,
): Promise<T[]> {
  const handle = new Set(divisiHandle);
  const perluCek = baris.filter(r => !bolehLewatJalurLain(r) && handle.has(r.sales_division ?? ''));
  if (perluCek.length === 0) return baris;

  const idPeminta = Array.from(new Set(perluCek.filter(r => !r.brand && r.requester_id && r.requester_id !== saya.id).map(r => r.requester_id as string)));
  const [{ data: peta }, { data: orang }] = await Promise.all([
    db.from('division_ivp_mappings').select('ivp_id, sales_division, brand_type').in('sales_division', Array.from(handle)),
    idPeminta.length
      ? db.from('users').select('id, sales_division, is_internal_sales').in('id', idPeminta)
      : Promise.resolve({ data: [] as OrangInternal[] }),
  ]);
  const semuaPeta = (peta ?? []) as PetaBrand[];
  const petaSaya = semuaPeta.filter(m => m.ivp_id === saya.id);
  const orangById = new Map(((orang ?? []) as OrangInternal[]).map(o => [o.id, o]));
  const ditolak = new Set(perluCek.filter(r => {
    const peminta = r.requester_id ? orangById.get(r.requester_id) ?? null : null;
    const petaPeminta = peminta ? semuaPeta.filter(m => m.ivp_id === peminta.id) : [];
    return !bolehLihatLewatDivisi(r, saya, petaSaya, peminta, petaPeminta);
  }).map(r => r.id));
  return ditolak.size ? baris.filter(r => !ditolak.has(r.id)) : baris;
}
