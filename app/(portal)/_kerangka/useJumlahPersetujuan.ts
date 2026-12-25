'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';

export interface JumlahPersetujuanParams {
  isFullAccess: boolean;
}

export function useJumlahPersetujuan({ isFullAccess }: JumlahPersetujuanParams) {
  const [pendingUsers, setPendingUsers] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);

  useEffect(() => {
    if (!isFullAccess) return;

    const refreshPendingCount = () => {
      Promise.all([
        supabase.from('users')
          .select('id', { count: 'exact', head: true })
          .eq('team_type', 'Pending Approval'),
        import('@/lib/jadwal/hitung-request').then(m => m.hitungRequestSalesTertunda()),
      ]).then(([userRes, jumlahRequest]) => {
        setPendingUsers((userRes).count ?? 0);
        setPendingRequests(jumlahRequest ?? 0);
      });
    };

    refreshPendingCount();

    const ch = supabase.channel('admin-pending-count-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reminders' }, () => {
        setTimeout(refreshPendingCount, 400);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        setTimeout(refreshPendingCount, 400);
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, [isFullAccess]);

  return { pendingUsers, pendingRequests };
}
