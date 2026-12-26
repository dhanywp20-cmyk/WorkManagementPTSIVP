import { supabase } from '@/lib/supabase/klien';
import { jumlahJadwal, satuPerJadwal } from './sebatch';

export async function hitungRequestSalesTertunda(): Promise<number | null> {
  try {
    const { data, error } = await supabase.from('reminders').select('id, batch_id')
      .eq('assigned_to', '').eq('status', 'pending').ilike('notes', '%[REQUEST SALES]%');
    return error ? null : jumlahJadwal(data ?? []);
  } catch {
    return null;
  }
}

export interface RequestMenunggu { id: string; project_name: string | null; created_at: string | null }

export async function requestSalesTerlama(banyak: number): Promise<RequestMenunggu[]> {
  const { data, error } = await supabase.from('reminders').select('id, batch_id, project_name, created_at')
    .eq('assigned_to', '').eq('status', 'pending').ilike('notes', '%[REQUEST SALES]%').order('created_at', { ascending: true }).limit(50);
  if (error) throw error;
  return satuPerJadwal(data ?? []).slice(0, banyak);
}
