'use client';
import { StatCard } from '@/components';
import {
  StatusDonutCard, SalesDivisionDonutCard, HandlerDonutCard, ProductDonutCard,
} from './DonutCards';
import { useKonteksTicket } from '../KonteksTicket';
import { tukarPilihanTeks, uraiPilihan } from '@/lib/kuis/pilihan-ganda';

export function StatsSection() {
  const k = useKonteksTicket();
  const { currentUser, currentUserTeamType } = k.sesi;
  const { tickets, ticketListRef } = k.data;
  const { stats, salesDivisionStats, productStats } = k.ringkasan;
  const {
    filterStatus, setFilterStatus, handlerFilter, setHandlerFilter, selectedHandlerTeam, setSelectedHandlerTeam, salesDivisionFilter, setSalesDivisionFilter,
    productFilter, setProductFilter
  } = k.filter;
  return (
    <>
      {currentUser?.role === "guest" && (
        <div className="mb-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 animate-slide-up anim-d80">
            {[
              { label: "Total Tickets", value: stats.total, sub: "Seluruh tiket saya", accent: "#4f46e5" },
              { label: "Waiting Approval", value: tickets.filter((t) => t.status === "Waiting Approval").length, sub: "Menunggu persetujuan", accent: "#c2410c" },
              { label: "Pending", value: stats.pending, sub: "Menunggu tindakan", accent: "#b45309" },
              { label: "In Progress", value: stats.processing, sub: "Sedang ditangani", accent: "#1d4ed8" },
              { label: "Solved", value: stats.solved, sub: "Terselesaikan", accent: "#047857" },
            ].map((card, i) => <StatCard key={i} {...card} />)}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 animate-zoom-in anim-d160">
            <StatusDonutCard
              data={[
                { name: "Waiting Approval", value: tickets.filter((t) => t.status === "Waiting Approval").length, color: "#FB923C" },
                ...stats.statusData,
              ].filter((d) => d.value > 0)}
              total={stats.total}
              onSliceClick={() => {}}
              title="Status Distribution"
              icon="🥧"
            />
            <HandlerDonutCard
              data={stats.handlerData.filter((h) => h.team.startsWith(`Team ${selectedHandlerTeam}`)).map((h, i: number) => ({ name: h.name, value: h.tickets, color: ["#7c3aed","#0ea5e9","#10b981","#e11d48","#f59e0b","#6366f1"][i%6] }))}
              total={stats.handlerData.filter((h) => h.team.startsWith(`Team ${selectedHandlerTeam}`)).reduce((s:number,h) => s+h.tickets, 0)}
              teamToggle={selectedHandlerTeam}
              onToggle={(t: "PTS" | "Services") => setSelectedHandlerTeam(t)}
              onSliceClick={() => {}}
              activeHandler={null}
              title="Team Handlers"
              icon="👥"
            />
            <SalesDivisionDonutCard
              data={salesDivisionStats.data}
              total={salesDivisionStats.total}
              onSliceClick={() => {}}
              activeDivision={null}
            />
            <ProductDonutCard
              data={productStats.data}
              total={productStats.total}
              onSliceClick={() => {}}
              activeProduct={null}
            />
          </div>
        </div>
      )}

      {(currentUser?.role === "admin" || currentUser?.role === "superadmin" || (currentUser?.role === "team" && currentUserTeamType === "Team PTS IVP" || currentUserTeamType === "Guest")) && (
        <div className="mb-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 animate-slide-up anim-d80">
            {[
              { label: "Total Tickets", value: stats.total, sub: "Seluruh tiket", accent: "#4f46e5", onClick: () => { setFilterStatus("All"); setHandlerFilter(null); }, active: filterStatus === "All" && !handlerFilter },
              {
                label: "Pending",
                value: stats.pending,
                sub: "Menunggu tindakan",
                accent: "#b45309",
                onClick: () => { setFilterStatus(filterStatus === "Pending" ? "All" : "Pending"); setHandlerFilter(null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); },
                active: filterStatus === "Pending",
              },
              {
                label: "In Progress",
                value: stats.processing,
                sub: "Sedang ditangani",
                accent: "#1d4ed8",
                onClick: () => { setFilterStatus(filterStatus === "In Progress" ? "All" : "In Progress"); setHandlerFilter(null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); },
                active: filterStatus === "In Progress",
              },
              {
                label: "Solved",
                value: stats.solved,
                sub: "Terselesaikan",
                accent: "#047857",
                onClick: () => { setFilterStatus(filterStatus === "Solved" ? "All" : "Solved"); setHandlerFilter(null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); },
                active: filterStatus === "Solved",
              },
              {
                label: "Overdue",
                value: stats.overdue,
                sub: "Berpotensi denda",
                accent: "#b91c1c",
                onClick: () => { setFilterStatus(filterStatus === "Overdue" ? "All" : "Overdue"); setHandlerFilter(null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); },
                active: filterStatus === "Overdue",
              },
              {
                label: "Solved Overdue",
                value: stats.solvedOverdue,
                sub: "Butuh verifikasi",
                accent: "#6d28d9",
                onClick: () => { setFilterStatus(filterStatus === "Solved Overdue" ? "All" : "Solved Overdue"); setHandlerFilter(null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); },
                active: filterStatus === "Solved Overdue",
              },
            ].map((card, i) => <StatCard key={i} {...card} />)}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 animate-zoom-in anim-d160">
            <StatusDonutCard
              data={stats.statusData}
              total={stats.statusData.reduce((s, d) => s + d.value, 0)}
              onSliceClick={(name: string) => {
                const mapped = name === "Solved (Overdue)" ? "Solved Overdue" : name;
                setFilterStatus((prev) => tukarPilihanTeks(prev, mapped, "All"));
                setHandlerFilter(null);
                ticketListRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
              activeStatus={uraiPilihan(filterStatus, "All").map((s) => s === "Solved Overdue" ? "Solved (Overdue)" : s)}
              title="Status Distribution"
              icon="🥧"
            />
            <HandlerDonutCard
              data={stats.handlerData.filter((h) => h.team.startsWith(`Team ${selectedHandlerTeam}`)).map((h, i: number) => ({
                name: h.name,
                value: h.tickets,
                color: ["#7c3aed", "#0ea5e9", "#10b981", "#e11d48", "#f59e0b", "#6366f1", "#14b8a6", "#f97316", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"][i % 12],
              }))}
              total={stats.handlerData.filter((h) => h.team.startsWith(`Team ${selectedHandlerTeam}`)).reduce((s, h) => s + h.tickets, 0)}
              teamToggle={selectedHandlerTeam}
              onToggle={(t: "PTS" | "Services") => setSelectedHandlerTeam(t)}
              onSliceClick={(name: string) => { setHandlerFilter((prev: string | null) => tukarPilihanTeks(prev, name, '') || null); setFilterStatus("All"); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); }}
              activeHandler={handlerFilter}
              title="Team Handlers"
              icon="👥"
            />
            <SalesDivisionDonutCard
              data={salesDivisionStats.data}
              total={salesDivisionStats.total}
              onSliceClick={(division: string) => { setSalesDivisionFilter((prev: string | null) => tukarPilihanTeks(prev, division, '') || null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); }}
              activeDivision={salesDivisionFilter}
            />
            <ProductDonutCard
              data={productStats.data}
              total={productStats.total}
              onSliceClick={(prod: string) => { setProductFilter((prev) => tukarPilihanTeks(prev, prod, '') || null); ticketListRef.current?.scrollIntoView({ behavior: "smooth" }); }}
              activeProduct={productFilter}
            />
          </div>
        </div>
      )}
    </>
  );
}
