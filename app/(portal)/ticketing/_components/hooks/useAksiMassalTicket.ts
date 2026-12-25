'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';
import { ActivityLog, Ticket } from '../shared';
import { eksporExcel } from '../data/ekspor-excel';
import { cetakTicket } from '../data/cetak-ticket';
import { supabase } from '@/lib/supabase/klien';

export interface AksiMassalTicketKonteks {
  currentUserTeamType: string;
  denganLogPenuh: (ticket: Ticket) => Promise<Ticket>;
  filteredTickets: Ticket[];
  isTicketOverdue: (ticket: Ticket) => boolean;
  muatLogPenuh: (idTiket: string[]) => Promise<Record<string, ActivityLog[]>>;
  notify: (type: "success" | "error", msg: string) => void;
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  stats: {
    total: number;
    pending: number;
    processing: number;
    solved: number;
    overdue: number;
    solvedOverdue: number;
    statusData: { name: string; value: number; color: string; }[];
    handlerData: { name: string; tickets: number; team: string; }[];
  };
  tickets: Ticket[];
}

export function useAksiMassalTicket({
  currentUserTeamType, denganLogPenuh, filteredTickets, isTicketOverdue, muatLogPenuh, notify, setTickets, stats,
  tickets,
}: AksiMassalTicketKonteks) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [bulkConfirm, setBulkConfirm] = useState(false);

  const toggleSelectId = (id: string) => setSelectedIds(prev => {
    const n = new Set(prev);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const toggleSelectAll = () => setSelectedIds(prev =>
    prev.size === filteredTickets.length ? new Set() : new Set(filteredTickets.map(t => t.id))
  );

  const jalankanEksporExcel = async () => {
    notify('success', 'Menyiapkan data ekspor...');
    let ticketsPenuh = tickets;
    let terfilterPenuh = filteredTickets;
    try {
      const peta = await muatLogPenuh(filteredTickets.map(t => t.id));
      const lengkapi = (t: Ticket) => (peta[t.id] ? { ...t, activity_logs: peta[t.id] } : t);
      terfilterPenuh = filteredTickets.map(lengkapi);
      ticketsPenuh = tickets.map(lengkapi);
    } catch {
    }
    eksporExcel({ tickets: ticketsPenuh, filteredTickets: terfilterPenuh, currentUserTeamType, stats, isTicketOverdue, notify });
  };

  const jalankanCetakTicket = async (ticket: Ticket) => {
    cetakTicket(await denganLogPenuh(ticket));
  };

  const jalankanBulkDelete = async () => {
    setBulkConfirm(false); setBulkDeleting(true);
    const ids = Array.from(selectedIds);
    const { error } = await supabase.from("tickets").delete().in("id", ids);
    if (!error) { setTickets(prev => prev.filter(t => !selectedIds.has(t.id))); setSelectedIds(new Set()); setSelectMode(false); }
    else notify("error", "Gagal: " + error.message);
    setBulkDeleting(false);
  };
  return {
    toggleSelectId, toggleSelectAll, jalankanEksporExcel, jalankanCetakTicket, jalankanBulkDelete, selectedIds,
    setSelectedIds, bulkDeleting, selectMode, setSelectMode, bulkConfirm, setBulkConfirm,
  };
}
