import { supabase } from '@/lib/supabase/klien';
import { jumlahJadwal } from './sebatch';

export async function hitungRequestSalesTertunda(): Promise<number | null> {
  try {
    const { data, error } = await supabase.from('reminders').select('id, batch_id')
      .eq('assigned_to', '').eq('status', 'pending').ilike('notes', '%[REQUEST SALES]%');
    return error ? null : jumlahJadwal(data ?? []);
  } catch {
    return null;
  }
}
