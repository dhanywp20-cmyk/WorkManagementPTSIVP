'use client';
import { useMemo } from 'react';
import { ChipPapan, KartuPapan, PapanKanban } from '@/components/shared/PapanKanban';
import { kelompokkanKolom, teksUmur, umurMs, type DefKolom } from '@/lib/papan';
import { useKonteksTicket } from './konteks-ticket';
import type { Ticket } from './shared';
import { TicketListBody } from './TicketListBody';

export const KOLOM_TICKET: DefKolom[] = [
  { k: 'Waiting Approval', judul: 'Menunggu approval', warna: '#f97316' },
  { k: 'Pending', judul: 'Pending', warna: '#f59e0b', cocok: ['Pending', 'Pending Action', 'Waiting PO from Sales'] },
  { k: 'Call', judul: 'Call', warna: '#0ea5e9' },
  { k: 'Onsite', judul: 'Onsite', warna: '#a855f7' },
  { k: 'In Progress', judul: 'In Progress', warna: '#3b82f6' },
  { k: 'Solved', judul: 'Solved', warna: '#10b981' },
  { k: 'Rejected', judul: 'Ditolak', warna: '#ef4444', cocok: ['Rejected', 'Cancelled'] },
];

const BOBOT: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const WARNA_PRIORITAS = { Critical: 'merah', High: 'kuning', Medium: 'biru', Low: 'slate' } as const;

export function urutTicket(a: Ticket, b: Ticket, telat: (t: Ticket) => boolean): number {
  if (a.status === 'Solved' || a.status === 'Rejected') return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  return Number(telat(b)) - Number(telat(a)) || (BOBOT[a.priority ?? 'Medium'] ?? 2) - (BOBOT[b.priority ?? 'Medium'] ?? 2)
    || (a.created_at ?? '').localeCompare(b.created_at ?? '');
}

export function PapanTicket() {
  const k = useKonteksTicket();
  const { fetchError, ticketsLoading, filteredTickets, isTicketOverdue } = k.data;
  const { bukaDetailTicket } = k.aksi;
  const telat = (t: Ticket) => isTicketOverdue(t) && t.status !== 'Solved';
  const kolom = useMemo(() => kelompokkanKolom(filteredTickets, t => t.status, KOLOM_TICKET)
    .map(c => ({ ...c, isi: [...c.isi].sort((a, b) => urutTicket(a, b, t => isTicketOverdue(t) && t.status !== 'Solved')) })), [filteredTickets, isTicketOverdue]);
  if (fetchError || ticketsLoading || !filteredTickets.length) return <TicketListBody />;
  return (
    <PapanKanban label="Papan ticket per status" kolom={kolom} kunci={t => t.id} kartu={t => (
      <KartuPapan judul={t.project_name || 'Tanpa nama proyek'} sorot={telat(t)} onClick={() => bukaDetailTicket(t)}
        aksen={telat(t) ? '#ef4444' : t.priority === 'Critical' ? '#dc2626' : t.priority === 'High' ? '#f59e0b' : undefined}
        sub={[t.issue_case, t.product].filter(Boolean).join(' · ')}
        chip={<>
          {telat(t) && <ChipPapan warna="merah">Overdue</ChipPapan>}
          {t.priority && <ChipPapan warna={WARNA_PRIORITAS[t.priority]}>{t.priority}</ChipPapan>}
          {t.status !== 'Solved' && t.status !== KOLOM_TICKET.find(c => (c.cocok ?? [c.k]).includes(t.status))?.k && <ChipPapan>{t.status}</ChipPapan>}
        </>}
        kaki={<>
          <span className="truncate">{t.assign_name || 'Belum di-assign'}</span>
          <span className="shrink-0 tabular-nums" title={`Dibuat ${t.created_at ? new Date(t.created_at).toLocaleString('id-ID') : '-'}`}>{teksUmur(umurMs(t.created_at))}</span>
        </>} />
    )} />
  );
}
