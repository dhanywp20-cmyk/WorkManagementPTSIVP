'use client';

import type { CSSProperties } from 'react';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { tukarPilihanTeks, uraiPilihan } from '@/lib/kuis/pilihan-ganda';
import { hitungSla } from '@/lib/tiket/sla';
import {
  ViewIconBtn, FlowchartIconBtn, PrintIconBtn, ApproveIconBtn, ReopenIconBtn, DeleteIconBtn, OverdueIconBtn,
  Paginasi,
} from '@/components';
import { Ico } from '../Ico';
import { formatDateTime, statusColors } from '../shared';
import { judulSla, WARNA_SLA } from './tampilan-sla';
import { useKonteksTicket } from '../KonteksTicket';
import { useRouter } from 'next/navigation';

export function TabelTiket() {
  const k = useKonteksTicket();
  const { teamMembers } = k.sesi;
  const { bolehUpdateTicket, canApproveAssign, canManageTickets } = k.izin;
  const { filteredTickets, paginatedTickets, isTicketOverdue, getOverdueSetting, getWarrantyInfo, ticketListRef } = k.data;
  const { productFilter, setProductFilter } = k.filter;
  const { currentPage, setCurrentPage, totalPages, ITEMS_PER_PAGE } = k.halaman;
  const { selectMode, selectedIds, toggleSelectId, toggleSelectAll } = k.pilih;
  const {
    bukaDetailTicket, bukaRingkasanAktivitas, bukaApprovalUntukTicket, jalankanCetakTicket: cetakTicket,
    bukaReopenTicket, bukaDeleteTicket, bukaOverdueSetting,
  } = k.aksi;
  const router = useRouter();
  return (
    <div className="hidden md:block overflow-x-auto bg-slate-100/60 px-3 pb-2">
      <table className="w-full table-fixed tabel-kartu" style={{ background: "transparent", minWidth: '1100px' }}>
        <colgroup>
          <col style={{ width: "3%" }} />
          <col style={{ width: "15%" }} />
          <col style={{ width: "9%" }} />
          <col style={{ width: "16%" }} />
          <col style={{ width: "12%" }} />
          <col style={{ width: "13%" }} />
          <col style={{ width: "9%" }} />
          <col style={{ width: "7%" }} />
          <col style={{ width: "7%" }} />
          <col style={{ width: "10%" }} />
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr>
            <th className="px-2 py-3 text-center text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              {selectMode && canManageTickets
                ? <input type="checkbox"
                    checked={selectedIds.size === filteredTickets.length && filteredTickets.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded-sm accent-red-600 cursor-pointer" title="Pilih Semua" />
                : 'No'}
            </th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Project / Lokasi</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Warranty</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Product</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">SN Unit</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Issue</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Ditugaskan ke</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Status</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">Sales</th>
            <th className="px-2 py-3 text-center text-[11px] font-bold text-slate-600 uppercase tracking-wider">Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedTickets.map((ticket, index) => {
            const overdue = isTicketOverdue(ticket);
            const overdueSetting = getOverdueSetting(ticket.id);
            const isSolvedOverdue = overdue && ticket.status === "Solved";
            const isActiveOverdue = overdue && ticket.status !== "Solved";
            return (
              <tr key={ticket.id} className="stagger-item"
                style={{
                  '--aksen-baris': isActiveOverdue ? '#f87171' : isSolvedOverdue ? '#c4b5fd' : '#cbd5e1',
                  '--bg-baris': isActiveOverdue ? 'var(--color-red-50, #fef2f2)' : isSolvedOverdue ? 'var(--color-purple-50, #faf5ff)' : 'var(--permukaan)',
                  '--bg-baris-sorot': isActiveOverdue ? '#fee2e2' : isSolvedOverdue ? '#f5f3ff' : '#fff5f5',
                } as CSSProperties}>
                <td className="px-2 py-3 align-middle text-center" onClick={e => e.stopPropagation()}>
                  {selectMode && canManageTickets
                    ? <input type="checkbox" checked={selectedIds.has(ticket.id)}
                        onChange={() => toggleSelectId(ticket.id)}
                        className="w-4 h-4 rounded-sm accent-red-600 cursor-pointer" />
                    : <span className="text-[11px] font-bold text-gray-500">{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</span>}
                </td>
                <td className="px-3 py-3 align-middle">
                  <div className="flex items-start gap-1">
                    {isActiveOverdue && <span className="mt-0.5 shrink-0" title="Overdue."><Ico name="alert" className="w-3.5 h-3.5 text-red-500" /></span>}
                    <div className="font-bold text-gray-800 text-sm wrap-break-word leading-tight">{ticket.project_name}</div>
                  </div>
                  {ticket.address && (
                    <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-0.5">
                      <Ico name="pin" className="w-3 h-3 shrink-0" />
                      <span className="truncate">{ticket.address.split(',')[0]}</span>
                    </div>
                  )}

                  <div className="text-[11px] text-gray-500 mt-1">{ticket.created_at ? formatDateTime(ticket.created_at) : "-"}</div>
                  {isActiveOverdue && <div className="text-xs text-red-600 font-bold mt-0.5"><IkonTeks nama="⏰" />OVERDUE</div>}
                </td>
                <td className="px-3 py-3 align-middle">
                  {(() => {
                    const w = getWarrantyInfo(ticket.project_name);
                    if (!w) return <span className="text-gray-400 text-xs">—</span>;
                    return (
                      <div>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold"
                          style={w.isIn
                            ? { background: "rgba(14,165,233,0.14)", color: "#0369a1" }
                            : { background: "rgba(239,68,68,0.12)", color: "#dc2626" }}>
                          {w.isIn ? "🛡️" : "⚠️"} {w.isIn ? "In" : "Out"}
                        </span>
                        <div className="text-[10px] text-gray-500 mt-0.5 leading-tight">
                          {w.wy}Y · s/d {w.expiryStr}
                        </div>
                        <div className="text-[10px] font-semibold mt-0.5"
                          style={{ color: w.isIn ? "#0369a1" : "#dc2626" }}>
                          {w.isIn ? `sisa ${w.diffDays}h` : `lewat ${Math.abs(w.diffDays)}h`}
                        </div>
                      </div>
                    );
                  })()}
                </td>
                <td className="px-3 py-3 align-middle">
                  {ticket.product && (
                    <button onClick={() => { setProductFilter(prev => tukarPilihanTeks(prev, ticket.product ?? '', '') || null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); }}
                      className="text-left text-[12px] font-semibold px-1.5 py-0.5 rounded-sm wrap-break-word leading-tight transition-all inline-block"
                      style={{ background: uraiPilihan(productFilter, '').includes(ticket.product ?? '') ? '#6366f1' : '#eef2ff', color: uraiPilihan(productFilter, '').includes(ticket.product ?? '') ? 'white' : '#4338ca' }}>
                      <Ikon nama="📦" ukuran="1em" className="inline-block align-[-0.12em]" /> {ticket.product}
                    </button>
                  )}
                </td>
                <td className="px-3 py-3 align-middle py-4"><div className="text-[13px] text-gray-600 wrap-break-word leading-tight">{ticket.sn_unit || "—"}</div></td>
                <td className="px-3 py-3 align-middle py-4"><div className="text-[13px] text-gray-700 wrap-break-word leading-tight">{ticket.issue_case}</div></td>
                <td className="px-3 py-3 align-middle py-4">
                  <div className="text-sm text-gray-700 wrap-break-word leading-tight">{ticket.assign_name}</div>
                  {(() => {
                    const handler = teamMembers.find(m => m.name === ticket.assign_name);
                    const handlerTeam = handler?.team_type || "Team PTS IVP";
                    const isServices = ticket.current_team === "Team Services" || !!ticket.services_status;
                    return (
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-xs font-semibold" style={{ color: handlerTeam === "Team Services" ? "#7c3aed" : "#2563eb" }}>
                          {handlerTeam}
                        </span>
                        {isServices && handlerTeam !== "Team Services" && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(220,38,38,0.1)", color: "#dc2626" }}>
                            → Svc
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </td>
                <td className="px-3 py-3 align-middle py-4">
                  <div className="flex flex-col gap-1 items-start max-w-full">
                    <span className={`inline-block max-w-full px-1.5 py-0.5 text-[11px] font-bold leading-tight ${statusColors[ticket.status] || statusColors["Pending"]}`}>
                      {ticket.status === "Waiting Approval" ? "⏳ Waiting Approval" : ticket.status}
                    </span>
                    {overdue && <span className={`inline-block max-w-full px-1.5 py-0.5 text-[11px] font-bold leading-tight ${ticket.status === "Solved" ? "bg-purple-100 text-purple-800" : statusColors["Overdue"]}`}>
                      {ticket.status === "Solved" ? "⚠️ Solved Overdue" : "🚨 Overdue"}
                    </span>}
                    {(() => {
                      const sla = hitungSla(ticket);
                      return sla && <span title={judulSla(ticket, sla)} className={`inline-block max-w-full px-1.5 py-0.5 rounded-sm text-[11px] font-bold leading-tight whitespace-nowrap ${WARNA_SLA[sla.tingkat]}`}>⏱ {sla.label}</span>;
                    })()}
                    {ticket.services_status && <span className={`inline-block max-w-full px-1.5 py-0.5 text-[11px] font-bold leading-tight ${statusColors[ticket.services_status]}`}>Svc: {ticket.services_status}</span>}
                    {ticket.status === "Onsite" && (
                      <button
                        onClick={e => { e.stopPropagation(); router.push('/reminder-schedule'); }}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-sm transition-colors"
                        style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' }}>
                        <IkonTeks nama="🗓" />Jadwal
                      </button>
                    )}
                  </div>
                 </td>
                <td className="px-2 py-3 align-middle">
                  <div className="text-xs text-gray-600 wrap-break-word leading-tight">{ticket.sales_name || "—"}</div>
                  {ticket.sales_division && <div className="text-xs text-purple-500 font-semibold mt-0.5">{ticket.sales_division}</div>}
                </td>
                <td className="px-1 py-2 align-middle">
                  <div className="flex flex-wrap items-center justify-center gap-1">
                    <div className="relative inline-flex">
                      <ViewIconBtn onClick={() => bukaDetailTicket(ticket)} title="Detail" />
                      {ticket.activity_logs && ticket.activity_logs.length > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center leading-none">{ticket.activity_logs.length}</span>
                      )}
                    </div>
                    <FlowchartIconBtn onClick={() => bukaRingkasanAktivitas(ticket)} />
                    <PrintIconBtn onClick={() => cetakTicket(ticket)} />
                    {canApproveAssign && ticket.status === "Waiting Approval" && (
                      <ApproveIconBtn onClick={() => bukaApprovalUntukTicket(ticket)} pulse />
                    )}
                    {ticket.status === "Solved" && bolehUpdateTicket(ticket) && (
                      <ReopenIconBtn onClick={() => bukaReopenTicket(ticket)} />
                    )}
                    {canManageTickets && (
                      <DeleteIconBtn onClick={() => bukaDeleteTicket(ticket)} />
                    )}
                    {canManageTickets && (
                      <OverdueIconBtn onClick={() => bukaOverdueSetting(ticket)} active={!!overdueSetting} />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Paginasi halaman={currentPage} setHalaman={setCurrentPage} totalHalaman={Math.max(1, totalPages)} mulai={(currentPage - 1) * ITEMS_PER_PAGE} total={filteredTickets.length} perHalaman={ITEMS_PER_PAGE} satuan="ticket" />
    </div>
  );
}
