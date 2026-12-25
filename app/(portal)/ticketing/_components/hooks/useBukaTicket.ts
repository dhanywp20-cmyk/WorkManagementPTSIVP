'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';
import { ActivityLog, Ticket, OverdueSetting } from '../shared';
import { supabase, supabaseServices } from '@/lib/supabase/klien';

export interface BukaTicketKonteks {
  fetchProjectReminders: (_ticketList?: Ticket[]) => Promise<void>;
  getOverdueSetting: (ticketId: string) => OverdueSetting | undefined;
  pendingApprovalTickets: Ticket[];
  setApprovalAssignee: Dispatch<SetStateAction<string>>;
  setApprovalAssignees: Dispatch<SetStateAction<Record<string, string>>>;
  setApprovalTicket: Dispatch<SetStateAction<Ticket | null>>;
  setDeleteConfirmText: Dispatch<SetStateAction<string>>;
  setDeleteTargetTicket: Dispatch<SetStateAction<Ticket | null>>;
  setOverdueForm: Dispatch<SetStateAction<{ due_hours: string; }>>;
  setOverdueTargetTicket: Dispatch<SetStateAction<Ticket | null>>;
  setReopenAssignee: Dispatch<SetStateAction<string>>;
  setReopenNotes: Dispatch<SetStateAction<string>>;
  setReopenTargetTicket: Dispatch<SetStateAction<Ticket | null>>;
  setSelectedTicket: Dispatch<SetStateAction<Ticket | null>>;
  setShowDeleteModal: Dispatch<SetStateAction<boolean>>;
  setShowOverdueSetting: Dispatch<SetStateAction<boolean>>;
  setShowReopenModal: Dispatch<SetStateAction<boolean>>;
  setShowTicketDetailPopup: Dispatch<SetStateAction<boolean>>;
}

export function useBukaTicket({
  fetchProjectReminders, getOverdueSetting, pendingApprovalTickets, setApprovalAssignee, setApprovalAssignees,
  setApprovalTicket, setDeleteConfirmText, setDeleteTargetTicket, setOverdueForm, setOverdueTargetTicket,
  setReopenAssignee, setReopenNotes, setReopenTargetTicket, setSelectedTicket, setShowDeleteModal,
  setShowOverdueSetting, setShowReopenModal, setShowTicketDetailPopup,
}: BukaTicketKonteks) {
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showActivitySummary, setShowActivitySummary] = useState(false);
  const [summaryTicket, setSummaryTicket] = useState<Ticket | null>(null);

  const muatLogPenuh = async (idTiket: string[]): Promise<Record<string, ActivityLog[]>> => {
    const peta: Record<string, ActivityLog[]> = {};
    if (idTiket.length === 0) return peta;
    const ambil = async (klien: typeof supabase, ids: string[]) => {
      const keluar: ActivityLog[] = [];
      for (let i = 0; i < ids.length; i += 100) {
        const { data } = await klien.from("activity_logs")
          .select("*")
          .in("ticket_id", ids.slice(i, i + 100))
          .order("created_at", { ascending: true });
        if (data) keluar.push(...(data as ActivityLog[]));
      }
      return keluar;
    };
    const [logPTS, logSvc] = await Promise.all([
      ambil(supabase, idTiket).catch(() => [] as ActivityLog[]),
      ambil(supabaseServices as typeof supabase, idTiket).catch(() => [] as ActivityLog[]),
    ]);
    for (const log of [...logPTS, ...logSvc]) {
      const kunci = log.ticket_id ?? "";
      if (!kunci) continue;
      const sudah = (peta[kunci] ??= []);
      if (!sudah.find(l => l.id === log.id)) sudah.push(log);
    }
    for (const kunci of Object.keys(peta)) {
      peta[kunci].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }
    return peta;
  };

  const denganLogPenuh = async (ticket: Ticket): Promise<Ticket> => {
    try {
      const peta = await muatLogPenuh([ticket.id]);
      const penuh = peta[ticket.id];
      return penuh && penuh.length > 0 ? { ...ticket, activity_logs: penuh } : ticket;
    } catch { return ticket; }
  };

  const bukaDetailTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket); setShowTicketDetailPopup(true);
  };
  const bukaRingkasanAktivitas = (ticket: Ticket) => {
    setSummaryTicket(ticket); setShowActivitySummary(true);
    void denganLogPenuh(ticket).then(lengkap => {
      setSummaryTicket(prev => (prev && prev.id === lengkap.id ? lengkap : prev));
    });
  };
  const bukaApprovalUntukTicket = (ticket: Ticket) => {
    setApprovalAssignees({}); setApprovalTicket(ticket); setApprovalAssignee("");
    fetchProjectReminders(pendingApprovalTickets); setShowApprovalModal(true);
  };
  const bukaReopenTicket = (ticket: Ticket) => { setReopenTargetTicket(ticket); setReopenAssignee(ticket.assign_name || ""); setReopenNotes(""); setShowReopenModal(true); };
  const bukaDeleteTicket = (ticket: Ticket) => { setDeleteTargetTicket(ticket); setDeleteConfirmText(""); setShowDeleteModal(true); };
  const bukaOverdueSetting = (ticket: Ticket) => {
    setOverdueTargetTicket(ticket);
    const existing = getOverdueSetting(ticket.id);
    setOverdueForm({ due_hours: existing?.due_hours ? String(existing.due_hours) : "48" });
    setShowOverdueSetting(true);
  };
  return {
    muatLogPenuh, denganLogPenuh, bukaDetailTicket, bukaRingkasanAktivitas, bukaApprovalUntukTicket,
    bukaReopenTicket, bukaDeleteTicket, bukaOverdueSetting, showApprovalModal, setShowApprovalModal,
    showActivitySummary, setShowActivitySummary, summaryTicket, setSummaryTicket,
  };
}
