'use client';

import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { NotificationItem, User } from '../shared';
import { muatNotifJadwal } from './sumber/jadwal';
import { muatLingkup } from './sumber/lingkup';
import { muatNotifPribadi } from './sumber/pribadi';
import { muatNotifRequestDesain } from './sumber/request-desain';
import { muatNotifReview } from './sumber/review';
import { muatNotifTiket } from './sumber/tiket';

export interface MuatNotifikasiKonteks {
  batasiLingkup: boolean;
  bolehJadwal: boolean;
  bolehRequire: boolean;
  bolehReview: boolean;
  bolehTiket: boolean;
  currentUser: User;
  isAdmin: boolean;
  kunciLingkup: string;
  lingkupKu: string[];
  roleLC: string;
  setPersonalNotifs: Dispatch<SetStateAction<NotificationItem[]>>;
  setPutaranMuat: Dispatch<SetStateAction<number>>;
  setReminderNotifs: Dispatch<SetStateAction<NotificationItem[]>>;
  setRequireNotifs: Dispatch<SetStateAction<NotificationItem[]>>;
  setReviewNotifs: Dispatch<SetStateAction<NotificationItem[]>>;
  setTicketNotifs: Dispatch<SetStateAction<NotificationItem[]>>;
  teamType: string;
}

export function useMuatNotifikasi({
  batasiLingkup, bolehJadwal, bolehRequire, bolehReview, bolehTiket, currentUser, isAdmin, kunciLingkup, lingkupKu,
  roleLC, setPersonalNotifs, setPutaranMuat, setReminderNotifs, setRequireNotifs, setReviewNotifs, setTicketNotifs,
  teamType,
}: MuatNotifikasiKonteks) {
  const fetchAll = useCallback(async () => {
    const lingkup = await muatLingkup({
      pengguna: currentUser, peran: roleLC, admin: isAdmin, kelompokAwal: teamType,
      batasiLingkup, kelompokDiizinkan: lingkupKu,
    });

    try {
      const tiket = await muatNotifTiket(lingkup);
      if (tiket) setTicketNotifs(tiket);
    } catch (e) { console.error('[notif] ticket fetch error:', e); }

    try { setRequireNotifs(await muatNotifRequestDesain(lingkup, bolehRequire)); }
    catch (e) { console.error('[notif] require fetch error:', e); }

    try { setReminderNotifs(await muatNotifJadwal(lingkup)); }
    catch (e) { console.error('[notif] reminder fetch error:', e); }

    try { setReviewNotifs(await muatNotifReview(lingkup, bolehReview)); }
    catch (e) { console.error('[notif] review fetch error:', e); }

    try { setPersonalNotifs(await muatNotifPribadi(currentUser.id)); } catch { }

    setPutaranMuat(n => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, roleLC, teamType, bolehTiket, bolehRequire, bolehJadwal, bolehReview, batasiLingkup, kunciLingkup]);

  return { fetchAll };
}
