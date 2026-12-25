import { supabase } from '@/lib/supabase/klien';
import { resolveBrandInternals, type Brand } from '@/lib/proyek/brand-routing';
import { brandPenginputInternal } from '@/lib/request-desain/brand-lingkup';
import type { User } from '../shared';
import type { InitialFormType } from '../form-baru/NewFormModal';

export interface RutePersetujuan {
  status: 'internal_review' | 'admin_review';
  idInternal: string | null;
  idInternal2: string | null;
  brand: Brand | null;
}

export interface SalesInternal { id: string; full_name: string; phone_number: string | null }

type HasilRute = { rute: RutePersetujuan } | { galat: string };

export async function tentukanRute(form: InitialFormType, pengguna: User, isPTS: boolean): Promise<HasilRute> {
  const rute: RutePersetujuan = {
    status: 'admin_review', idInternal: null, idInternal2: null, brand: (form.brand as Brand | undefined) ?? null,
  };
  if (isPTS) return { rute };

  const { data: akun } = await supabase.from('users').select('is_internal_sales, team_type').eq('id', pengguna.id).maybeSingle();
  if (akun?.is_internal_sales) {
    const atasNamaLain = !!form.sales_name.trim() && form.sales_name.trim() !== pengguna.full_name;
    const divisiTujuan = (atasNamaLain ? form.sales_division : pengguna.sales_division)?.trim() || '';
    const { data: peta } = await supabase.from('division_ivp_mappings').select('sales_division, brand_type').eq('ivp_id', pengguna.id);
    rute.brand = brandPenginputInternal(peta ?? [], divisiTujuan, pengguna.sales_division);
    if (atasNamaLain) rute.idInternal = pengguna.id;
  }

  const divisi = (pengguna.sales_division || form.sales_division || '').trim();
  if (akun?.is_internal_sales || akun?.team_type === 'Marketing' || !divisi) return { rute };
  if (!rute.brand) return { galat: 'Pilih Marketing Brand terlebih dahulu (MVI / IVP / Kedua Brand).' };

  const pic = await resolveBrandInternals(divisi, rute.brand);
  if (pic.missing.length > 0) {
    return { galat: `Divisi ${divisi} belum punya PIC Sales Internal untuk brand: ${pic.missing.join(' & ')}. Hubungi Admin untuk mapping terlebih dahulu.` };
  }
  rute.status = 'internal_review';
  rute.idInternal = (pic.mvi ?? pic.ivp)?.id ?? null;
  if (rute.brand === 'BOTH' && pic.mvi && pic.ivp && pic.mvi.id !== pic.ivp.id) rute.idInternal2 = pic.ivp.id;
  return { rute };
}

export async function muatSalesInternal(rute: RutePersetujuan): Promise<SalesInternal[]> {
  if (rute.status !== 'internal_review') return [];
  const ids = [rute.idInternal, rute.idInternal2].filter((id): id is string => !!id);
  if (!ids.length) return [];
  const { data } = await supabase.from('users').select('id, full_name, phone_number').in('id', ids);
  return data ?? [];
}
