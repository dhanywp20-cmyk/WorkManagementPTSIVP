import { supabase } from '@/lib/supabase/klien';
import { ingat, UMUR_RUJUKAN } from '@/lib/umum/cache-singkat';

export async function ambilLibur(mulai: string, akhir: string): Promise<{ data: string[] | null; error: unknown }> {
  const { data, error } = await ingat(`hari-libur:${mulai}:${akhir}`,
    () => supabase.from('picket_holidays').select('date').gte('date', mulai).lte('date', akhir), UMUR_RUJUKAN);
  return { data: data && data.map(l => String(l.date).slice(0, 10)), error };
}
