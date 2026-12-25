'use client';

import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { useSearchParams } from 'next/navigation';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import type { Ticket, User } from '../shared';
import { ambilTiketTertentu } from '../data/data-ticket';

interface TautanTicketParams {
  currentUser: User | null;
  notify: (type: 'success' | 'error', msg: string) => void;
  setSearchProject: Dispatch<SetStateAction<string>>;
  setSelectedTicket: Dispatch<SetStateAction<Ticket | null>>;
  setShowNewTicket: Dispatch<SetStateAction<boolean>>;
  setShowTicketDetailPopup: Dispatch<SetStateAction<boolean>>;
  tickets: Ticket[];
  ticketsLoading: boolean;
}

export function useTautanTicket({
  currentUser, notify, setSearchProject, setSelectedTicket, setShowNewTicket, setShowTicketDetailPopup, tickets, ticketsLoading,
}: TautanTicketParams) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearchProject(q);
  }, [searchParams, setSearchProject]);

  useEffect(() => {
    if (searchParams.get('buat') === '1') setShowNewTicket(true);
  }, [searchParams, setShowNewTicket]);

  const sudahBukaDariNotif = useRef(false);
  useEffect(() => {
    if (sudahBukaDariNotif.current || ticketsLoading || !currentUser) return;
    const openId = searchParams.get('open');
    if (!openId) return;
    sudahBukaDariNotif.current = true;
    const buka = (t: Ticket) => { setSelectedTicket(t); setShowTicketDetailPopup(true); };
    const target = tickets.find(t => t.id === openId);
    if (target) { buka(target); return; }
    const pesanTidakAda = 'Ticket tidak ditemukan atau di luar akses Anda.';
    if (!/^[0-9a-f-]{36}$/i.test(openId) || (currentUser.role === 'guest' && !isPimpinan(currentUser))) {
      notify('error', pesanTidakAda);
      return;
    }
    ambilTiketTertentu(currentUser, [openId])
      .then(([t]) => (t ? buka(t) : notify('error', pesanTidakAda)))
      .catch(() => notify('error', 'Gagal membuka ticket. Coba lagi.'));
  }, [searchParams, tickets, ticketsLoading, currentUser]); // eslint-disable-line react-hooks/exhaustive-deps
}
