'use client';

import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { getSession, clearSession } from '@/lib/auth/sesi';
import { cobaIdentitas, kutipNilai } from '@/lib/pengguna/identitas';
import { supabase } from '@/lib/supabase/klien';
import { KUNCI_PENGATURAN } from '@/lib/pengaturan/kunci';
import { TeamUser, Reminder } from '../shared';

export interface SesiJadwalParams {
  setCurrentUser: Dispatch<SetStateAction<TeamUser | null>>;
  setLoginTime: Dispatch<SetStateAction<number | null>>;
  fetchTeamUsers: () => Promise<void>;
  fetchGuestUsers: () => Promise<void>;
  fetchPTSCabangUsers: () => Promise<void>;
  fetchRemindersQuiet: (user?: TeamUser | null) => Promise<void>;
  setAppReady: Dispatch<SetStateAction<boolean>>;
  setMyReminders: Dispatch<SetStateAction<Reminder[]>>;
  setShowNotificationPopup: Dispatch<SetStateAction<boolean>>;
  setManagerUserId: Dispatch<SetStateAction<string>>;
  currentUser: TeamUser | null;
  setMyJabatan: Dispatch<SetStateAction<string>>;
  setMyIsInternalSales: Dispatch<SetStateAction<boolean>>;
}

export function useSesiJadwal({
  setCurrentUser, setLoginTime, fetchTeamUsers, fetchGuestUsers, fetchPTSCabangUsers, fetchRemindersQuiet,
  setAppReady, setMyReminders, setShowNotificationPopup, setManagerUserId, currentUser, setMyJabatan,
  setMyIsInternalSales,
}: SesiJadwalParams) {
  useEffect(() => {
    const user = getSession<TeamUser>();
    if (!user) {
      const target = window.top !== window ? window.top : window;
      if (target) target.location.href = '/dashboard';
      return;
    }
    setCurrentUser(user);
    setLoginTime(Date.now());

    Promise.all([
      fetchTeamUsers(),
      fetchGuestUsers(),
      fetchPTSCabangUsers(),
      fetchRemindersQuiet(user),
    ]).then(() => {
      setAppReady(true);
      if (user && (user.role === 'team' || user.role === 'admin')) {
        cobaIdentitas(async pakaiUuid => await supabase
          .from('reminders')
          .select('*')
          .or(pakaiUuid
            ? `assign_user_id.eq.${user.id},assigned_to.eq.${kutipNilai(user.username)}`
            : `assigned_to.eq.${kutipNilai(user.username)}`)
          .neq('status', 'done')
          .neq('status', 'cancelled')
          .order('due_date', { ascending: true }))
          .then(({ data: activeData }: { data: any[] | null }) => {
            const active = (activeData ?? []) as Reminder[];
            if (active.length > 0) {
              setMyReminders(active);
              setTimeout(() => setShowNotificationPopup(true), 800);
            }
          });
      }
    });

    const ch = supabase.channel('reminders-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reminders' }, () => {
        const u = getSession<TeamUser>() ?? user;
        fetchRemindersQuiet(u);
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, []);

  useEffect(() => {
    const checkSession = () => {
      const valid = getSession();
      if (!valid) {
        clearSession();
        const target = window.top !== window ? window.top : window;
        if (target) target.location.href = '/dashboard';
      }
    };
    checkSession();
    const interval = setInterval(checkSession, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    supabase.from('app_settings').select('value').eq('key', KUNCI_PENGATURAN.MANAGER).maybeSingle()
      .then((res: { data: { value: unknown } | null }) => { const v = res.data?.value; if (v) setManagerUserId(String(v).replace(/^"|"$/g, '')); });
  }, [setManagerUserId]);

  useEffect(() => {
    if (!currentUser?.id) return;
    supabase.from('users').select('jabatan, is_internal_sales').eq('id', currentUser.id).maybeSingle()
      .then((res: { data: { jabatan: string | null; is_internal_sales: boolean | null } | null }) => {
        setMyJabatan(res.data?.jabatan ?? '');
        setMyIsInternalSales(!!res.data?.is_internal_sales);
      });
  }, [currentUser?.id, setMyIsInternalSales, setMyJabatan]);
}
