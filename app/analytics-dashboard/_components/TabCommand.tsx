'use client';

import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { StatCard } from '@/components';
import { Ikon } from '@/components/ui/Ikon';
import { Panel, Empty, Row } from './PanelAnalitik';
import type { Stats, User } from './tipe';

interface TabCommandProps {
  loading: boolean;
  stats: Stats | null;
  fmtD: (d: string) => string;
  user: User;
  rel: (d: string) => string;
}

export function TabCommand({ loading, stats, fmtD, user, rel }: TabCommandProps) {
  return (
    <div className="space-y-4">
      {loading
        ? <InlineSpinner />
        : <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Tiket Open"     value={stats?.ticketOpen ?? 0}      sub={`${stats?.ticketOverdue ?? 0} overdue`} accent="#b91c1c" />
            <StatCard label="Jadwal Pending" value={stats?.reminderPending ?? 0} sub="Belum di-assign"                        accent="#1d4ed8" />
            <StatCard label="Proyek Pending" value={stats?.projectPending ?? 0}  sub="Design request"                         accent="#6d28d9" />
            <StatCard label="User Pending"   value={stats?.userPending ?? 0}     sub="Menunggu aktivasi"                      accent="#b45309" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Panel title="Tiket Overdue" icon="🚨" color="#dc2626" borderClr="rgba(220,38,38,0.22)" count={stats?.ticketOverdue}>
              {!(stats?.overdueTickets?.length) ? <Empty emoji="✅" msg="Tidak ada tiket overdue" /> : (stats?.overdueTickets ?? []).map(t => (
                <Row key={t.id} dot="#dc2626" title={t.project_name} sub={`${t.assign_name} · ${fmtD(t.date)}`} badge="OVERDUE" badgeBg="#fee2e2" badgeColor="#991b1b" badgeBorder="#fca5a5" />
              ))}
            </Panel>
            <Panel title="Request Jadwal Belum Di-Assign" icon="📅" color="#2563eb" borderClr="rgba(37,99,235,0.22)" count={stats?.reminderPending}>
              {!(stats?.pendingReminders?.length) ? <Empty emoji="✅" msg="Semua jadwal sudah diproses" /> : (stats?.pendingReminders ?? []).map(r => (
                <Row key={r.id} dot="#2563eb" title={r.project_name} sub={`${r.category??'—'} · Due: ${fmtD(r.due_date)}`} badge="UNASSIGNED" badgeBg="#eff6ff" badgeColor="#1d4ed8" badgeBorder="#bfdbfe" />
              ))}
            </Panel>
            <Panel title="Proyek Design Menunggu Proses" icon="🏗️" color="#7c3aed" borderClr="rgba(124,58,237,0.22)" count={stats?.projectPending}>
              {!(stats?.pendingProjects?.length) ? <Empty emoji="✅" msg="Tidak ada proyek pending" /> : (stats?.pendingProjects ?? []).map(p => (
                <Row key={p.id} dot="#7c3aed" title={p.project_name} sub={`${p.sales_name} · ${fmtD(p.created_at)}`} badge="PENDING" badgeBg="#faf5ff" badgeColor="#6d28d9" badgeBorder="#e9d5ff" />
              ))}
            </Panel>
            <Panel title={`My Tasks - ${user.full_name.split(' ')[0]}`} icon="📋" color="#059669" borderClr="rgba(5,150,105,0.22)">
              {!(stats?.myTodayReminders?.length) && !(stats?.myOpenTickets?.length)
                ? <Empty emoji="🎉" msg="Tidak ada task aktif untuk Anda" />
                : <>
                    {(stats?.myTodayReminders ?? []).map(r => (<Row key={r.id} dot="#059669" title={r.project_name} sub={`📅 ${r.category} · Hari ini`} badge="TODAY" badgeBg="#d1fae5" badgeColor="#065f46" badgeBorder="#6ee7b7" />))}
                    {(stats?.myOpenTickets ?? []).map(t => {
                      const terlambat = t.status === 'Overdue';
                      return (
                        <Row key={t.id} dot={terlambat ? '#dc2626' : '#059669'} title={t.project_name} sub={`🎫 Tiket · ${t.status}`} badge={t.status}
                          badgeBg={terlambat ? '#fee2e2' : '#d1fae5'} badgeColor={terlambat ? '#991b1b' : '#065f46'} badgeBorder={terlambat ? '#fca5a5' : '#6ee7b7'} />
                      );
                    })}
                  </>
              }
            </Panel>
          </div>

          <div className="rounded-2xl overflow-hidden" style={{background:'rgba(255,255,255,0.97)',border:'1px solid rgba(0,0,0,0.07)'}}>
            <div className="px-4 py-3 flex items-center gap-2" style={{background:'rgba(0,0,0,0.025)',borderBottom:'1px solid rgba(0,0,0,0.06)'}}>
              <span className="text-base select-none"><Ikon nama="⚡" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <span className="font-bold text-gray-700 text-sm">Aktivitas Platform Terbaru</span>
            </div>
            {!(stats?.activity?.length)
              ? <Empty emoji="📭" msg="Belum ada aktivitas" />
              : (stats?.activity ?? []).map(a => (
                  <div key={a.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{background:a.dot}} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{a.label}</p>
                      <p className="text-xs text-gray-500 truncate">{a.sub}</p>
                    </div>
                    <span className="text-[11px] text-gray-500 shrink-0 tabular-nums">{rel(a.time)}</span>
                  </div>
                ))
            }
          </div>
        </>
      }
    </div>
  );
}
