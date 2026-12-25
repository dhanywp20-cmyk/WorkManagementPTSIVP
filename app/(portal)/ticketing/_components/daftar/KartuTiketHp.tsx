'use client';

import {
  MobileListCard, MobileCardBadge, ViewIconBtn, FlowchartIconBtn, PrintIconBtn, ApproveIconBtn, ReopenIconBtn,
  DeleteIconBtn, OverdueIconBtn, Paginasi,
} from '@/components';
import { hitungSla } from '@/lib/tiket/sla';
import { Ico } from '../Ico';
import { formatDateTime, statusColors } from '../shared';
import { WARNA_SLA, judulSla } from './tampilan-sla';
import { useKonteksTicket } from '../KonteksTicket';

export function KartuTiketHp() {
  const k = useKonteksTicket();
  const { currentUserTeamType } = k.sesi;
  const { bolehUpdateTicket, canApproveAssign, canManageTickets } = k.izin;
  const { filteredTickets, paginatedTickets, isTicketOverdue, getOverdueSetting } = k.data;
  const { currentPage, setCurrentPage, totalPages, ITEMS_PER_PAGE } = k.halaman;
  const {
    bukaDetailTicket, bukaRingkasanAktivitas, bukaApprovalUntukTicket, jalankanCetakTicket: cetakTicket,
    bukaReopenTicket, bukaDeleteTicket, bukaOverdueSetting,
  } = k.aksi;
  return (
    <div className="md:hidden bg-gray-50/70 p-1.5 space-y-1.5">
      {paginatedTickets.map((ticket) => {
        const overdue = isTicketOverdue(ticket);
        const overdueSetting = getOverdueSetting(ticket.id);
        const isActiveOverdue = overdue && ticket.status !== "Solved";
        return (
          <MobileListCard
            key={ticket.id}
            highlight={isActiveOverdue}
            accent={isActiveOverdue ? "#f87171" : undefined}
            titlePrefix={isActiveOverdue ? <Ico name="alert" className="w-3.5 h-3.5 text-red-500 shrink-0" /> : undefined}
            title={ticket.project_name}
            meta={<>
              {ticket.address && (
                <p className="truncate flex items-center gap-1"><Ico name="pin" className="w-3 h-3 shrink-0" />{ticket.address.split(',')[0]}</p>
              )}
              <p>{ticket.created_at ? formatDateTime(ticket.created_at) : '—'}</p>
            </>}
            badges={<>
              <MobileCardBadge className={ticket.status === "Waiting Approval" ? statusColors["Waiting Approval"] : statusColors[ticket.status] || statusColors["Pending"]}>
                {ticket.status === "Waiting Approval" ? "⏳ Waiting" : ticket.status}
              </MobileCardBadge>
              {overdue && (
                <MobileCardBadge className={ticket.status === "Solved" ? "bg-purple-100 text-purple-800 border-purple-400" : statusColors["Overdue"]}>
                  {ticket.status === "Solved" ? "⚠️ Overdue" : "🚨 Overdue"}
                </MobileCardBadge>
              )}
              {(() => { const sla = hitungSla(ticket); return sla && <MobileCardBadge className={WARNA_SLA[sla.tingkat]}><span title={judulSla(ticket, sla)}>⏱ {sla.label}</span></MobileCardBadge>; })()}
            </>}
            fields={[
              { label: "Issue",   value: ticket.issue_case },
              { label: "Handler", value: ticket.assign_name || '—' },
              { label: "Product", value: ticket.product, valueClass: "text-indigo-600 font-semibold", hide: !ticket.product },
              { label: "Sales",   value: ticket.sales_name, hide: !ticket.sales_name },
              { label: "SN",      value: ticket.sn_unit, span2: true, valueClass: "text-gray-600", hide: !ticket.sn_unit },
            ]}
            actions={<>
              <ViewIconBtn onClick={() => bukaDetailTicket(ticket)} title="Detail" />
              <FlowchartIconBtn onClick={() => bukaRingkasanAktivitas(ticket)} />
              <PrintIconBtn onClick={() => cetakTicket(ticket)} />
              {canApproveAssign && ticket.status === "Waiting Approval" && (
                <ApproveIconBtn onClick={() => bukaApprovalUntukTicket(ticket)} pulse />
              )}
              {ticket.status === "Solved" && bolehUpdateTicket(ticket) && currentUserTeamType !== "Team Services" && (
                <ReopenIconBtn onClick={() => bukaReopenTicket(ticket)} />
              )}
              {canManageTickets && (
                <DeleteIconBtn onClick={() => bukaDeleteTicket(ticket)} />
              )}
              {canManageTickets && (
                <OverdueIconBtn onClick={() => bukaOverdueSetting(ticket)} active={!!overdueSetting} />
              )}
            </>}
          />
        );
      })}
      <Paginasi halaman={currentPage} setHalaman={setCurrentPage} totalHalaman={Math.max(1, totalPages)} mulai={(currentPage - 1) * ITEMS_PER_PAGE} total={filteredTickets.length} perHalaman={ITEMS_PER_PAGE} satuan="ticket" />
    </div>
  );
}
