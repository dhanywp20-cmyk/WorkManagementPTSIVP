'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';
import { Reminder, TeamUser } from '../shared';
import { ambilReminderUntuk } from '../data/data-reminder';
import { getSession } from '@/lib/auth/sesi';
import { pesanGalat } from '@/lib/galat/pesan';

export interface MuatJadwalKonteks {
  currentUser: TeamUser | null;
  managerUserId: string;
  setReminders: Dispatch<SetStateAction<Reminder[]>>;
}

export function useMuatJadwal({ currentUser, managerUserId, setReminders }: MuatJadwalKonteks) {
  const [listLoading, setListLoading]       = useState(false);
  const [fetchError, setFetchError]         = useState<string|null>(null);

  const fetchRemindersForUser = (activeUser: TeamUser | null): Promise<Reminder[]> => ambilReminderUntuk(activeUser, managerUserId);

  const fetchRemindersQuiet = async (user?: TeamUser | null) => {
    let activeUser: TeamUser | null = user ?? currentUser;
    if (!activeUser) activeUser = getSession<TeamUser>();
    const data = await fetchRemindersForUser(activeUser);
    setReminders(data);
  };

  const fetchReminders = async () => {
    setListLoading(true);
    setFetchError(null);
    let activeUser: TeamUser | null = currentUser;
    if (!activeUser) activeUser = getSession<TeamUser>();
    try {
      const data = await fetchRemindersForUser(activeUser);
      setReminders(data);
    } catch (err) {
      setFetchError(pesanGalat(err) ?? 'Gagal memuat data');
    }
    setListLoading(false);
  };
  return { fetchRemindersForUser, fetchRemindersQuiet, fetchReminders, listLoading, fetchError, setFetchError };
}
