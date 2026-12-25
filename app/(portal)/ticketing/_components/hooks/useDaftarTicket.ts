'use client';

import { useState, useEffect, useMemo } from 'react';
import { User, TeamMember, Ticket, OverdueSetting, masukRingkasanPending, TAHUN_TERBARU } from '../shared';
import { supabase } from '@/lib/supabase/klien';
import { cocokPilihan, uraiPilihan } from '@/lib/kuis/pilihan-ganda';
import { isAssignablePTSTeam, bolehDitugaskanOleh, adalahAdminMurni } from '@/lib/pengguna/tim';

export interface DaftarTicketKonteks {
  ITEMS_PER_PAGE: 15;
  currentUser: User | null;
  currentUserTeamType: string;
  isTicketOverdue: (ticket: Ticket) => boolean;
  overdueSettings: OverdueSetting[];
  teamMembers: TeamMember[];
  tickets: Ticket[];
}

export function useDaftarTicket({
  ITEMS_PER_PAGE, currentUser, currentUserTeamType, isTicketOverdue, overdueSettings, teamMembers, tickets,
}: DaftarTicketKonteks) {
  const [handlerFilter, setHandlerFilter] = useState<string | null>(null);
  const [salesDivisionFilter, setSalesDivisionFilter] = useState<string | null>(null);
  const [productFilter, setProductFilter] = useState<string | null>(null);
  const [searchProduct, setSearchProduct] = useState("");
  const [searchProject, setSearchProject] = useState("");
  const [searchSalesName, setSearchSalesName] = useState("");
  const [filterYear, setFilterYear] = useState<string>(TAHUN_TERBARU);
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const projectName = t.project_name || "";
      const issueCase = t.issue_case || "";
      const salesName = t.sales_name || "";
      const match = projectName.toLowerCase().includes(searchProject.toLowerCase()) || issueCase.toLowerCase().includes(searchProject.toLowerCase());
      const salesNameMatch = salesName.toLowerCase().includes(searchSalesName.toLowerCase());
      const ticketYear = t.created_at ? new Date(t.created_at).getFullYear().toString() : "";
      const yearMatch = filterYear === TAHUN_TERBARU || ticketYear === filterYear;
      const cocokStatus = (fs: string) => {
        if (fs === "Overdue") return isTicketOverdue(t) && t.status !== "Solved";
        if (fs === "Solved Overdue") return isTicketOverdue(t) && t.status === "Solved";
        if (currentUserTeamType === "Team Services") return t.services_status === fs || t.status === fs;
        if (fs === "Pending") return masukRingkasanPending(t.status);
        return t.status === fs;
      };
      const daftarStatus = uraiPilihan(filterStatus, "All");
      const statusMatch = daftarStatus.length === 0 || daftarStatus.some(cocokStatus);
      const handlerMatch = cocokPilihan(handlerFilter, t.assign_name, '');
      const divisionMatch = cocokPilihan(salesDivisionFilter, t.sales_division, '');
      const productMatch = cocokPilihan(productFilter, t.product || "", '');
      const productSearchMatch = !searchProduct || (t.product || "").toLowerCase().includes(searchProduct.toLowerCase());
      let teamVisibility = true;
      if (currentUserTeamType === "Team Services") teamVisibility = t.current_team === "Team Services" || !!t.services_status;
      if (t.status === "Waiting Approval" && currentUser?.role !== "admin" && currentUser?.role !== "superadmin" && currentUserTeamType !== "Team Services") {
        teamVisibility = teamVisibility && t.created_by === currentUser?.username;
      }
      return match && salesNameMatch && yearMatch && statusMatch && teamVisibility && handlerMatch && divisionMatch && productMatch && productSearchMatch;
    });
  }, [tickets, searchProject, searchSalesName, filterYear, filterStatus, currentUserTeamType, overdueSettings, handlerFilter, salesDivisionFilter, productFilter, searchProduct]);

  useEffect(() => { setCurrentPage(1); }, [searchProject, searchSalesName, filterYear, filterStatus, handlerFilter, salesDivisionFilter, productFilter, searchProduct]);

  const totalPages = Math.ceil(filteredTickets.length / ITEMS_PER_PAGE);
  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTickets.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTickets, currentPage, ITEMS_PER_PAGE]);

  const stats = useMemo(() => {
    const total = tickets.length;
    const processing = tickets.filter((t) => t.status === "In Progress").length;
    const pending = tickets.filter((t) => masukRingkasanPending(t.status)).length;
    const solved = tickets.filter((t) => t.status === "Solved").length;
    const overdue = tickets.filter((t) => isTicketOverdue(t) && t.status !== "Solved").length;
    const solvedOverdue = tickets.filter((t) => isTicketOverdue(t) && t.status === "Solved").length;
    const pendingTepat = tickets.filter((t) => masukRingkasanPending(t.status) && !isTicketOverdue(t)).length;
    const processingTepat = tickets.filter((t) => t.status === "In Progress" && !isTicketOverdue(t)).length;
    return {
      total, pending, processing, solved, overdue, solvedOverdue,
      statusData: [
        { name: "Pending", value: pendingTepat, color: "#FCD34D" },
        { name: "In Progress", value: processingTepat, color: "#60A5FA" },
        { name: "Solved", value: solved - solvedOverdue, color: "#34D399" },
        ...(overdue > 0 ? [{ name: "Overdue", value: overdue, color: "#EF4444" }] : []),
        ...(solvedOverdue > 0 ? [{ name: "Solved (Overdue)", value: solvedOverdue, color: "#9333ea" }] : []),
      ].filter((d) => d.value > 0),
      handlerData: Object.entries(tickets.reduce((acc, t) => { acc[t.assign_name] = (acc[t.assign_name] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([name, tickets]) => {
        const member = teamMembers.find((m) => m.name.trim().toLowerCase() === name.trim().toLowerCase());
        return { name, tickets, team: member?.team_type || "Team PTS IVP" };
      }),
    };
  }, [tickets, overdueSettings]);

  const salesDivisionStats = useMemo(() => {
    const divisionCounts: Record<string, number> = {};
    tickets.forEach((t) => { if (t.sales_division) divisionCounts[t.sales_division] = (divisionCounts[t.sales_division] || 0) + 1; });
    const colors = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4", "#84CC16", "#F97316", "#6366F1", "#14B8A6", "#F43F5E", "#A855F7", "#22D3EE", "#EAB308"];
    const divisionData = Object.entries(divisionCounts).map(([name, value], i) => ({ name, value, color: colors[i % colors.length] })).sort((a, b) => b.value - a.value);
    return { data: divisionData, total: divisionData.reduce((sum, d) => sum + d.value, 0) };
  }, [tickets]);

  const productStats = useMemo(() => {
    const counts: Record<string, number> = {};
    tickets.forEach((t) => { if (t.product) counts[t.product] = (counts[t.product] || 0) + 1; });
    const colors = ["#3B82F6","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899","#06B6D4","#84CC16","#F97316","#6366F1","#14B8A6","#F43F5E","#A855F7","#22D3EE","#EAB308"];
    const data = Object.entries(counts)
      .map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }))
      .sort((a, b) => b.value - a.value);
    return { data, total: data.reduce((s, d) => s + d.value, 0) };
  }, [tickets]);

  const [tahunTersedia, setTahunTersedia] = useState<string[]>([]);
  useEffect(() => {
    if (!currentUser) return;
    let hidup = true;
    (async () => {
      const { data } = await supabase.from("tickets").select("created_at");
      if (!hidup || !data) return;
      const tahun = new Set<string>();
      for (const b of data as { created_at: string | null }[]) {
        if (b.created_at) tahun.add(new Date(b.created_at).getFullYear().toString());
      }
      setTahunTersedia(Array.from(tahun).sort((a, b) => parseInt(b) - parseInt(a)));
    })();
    return () => { hidup = false; };
  }, [currentUser]);

  const availableYears = useMemo(() => {
    const years = new Set<string>(tahunTersedia);
    tickets.forEach((t) => { if (t.created_at) years.add(new Date(t.created_at).getFullYear().toString()); });
    return Array.from(years).sort((a, b) => parseInt(b) - parseInt(a));
  }, [tickets, tahunTersedia]);

  const uniqueProjectNames = useMemo(() => {
    const names = tickets.map((t) => t.project_name);
    return Array.from(new Set(names)).sort();
  }, [tickets]);

  const penugasAdmin = adalahAdminMurni(currentUser);
  const teamPTSMembers = useMemo(() => teamMembers.filter((m) => bolehDitugaskanOleh(m, penugasAdmin)), [teamMembers, penugasAdmin]);
  const teamServicesMembers = useMemo(() => teamMembers.filter((m) => m.team_type === "Team Services" && m.jabatan !== "Manager"), [teamMembers]);
  const supervisorMembers = useMemo(() => teamMembers.filter((m) => isAssignablePTSTeam(m.team_type) && m.jabatan === "Supervisor"), [teamMembers]);
  return {
    filteredTickets, totalPages, paginatedTickets, stats, salesDivisionStats, productStats, tahunTersedia,
    setTahunTersedia, availableYears, uniqueProjectNames, penugasAdmin, teamPTSMembers, teamServicesMembers,
    supervisorMembers, handlerFilter, setHandlerFilter, salesDivisionFilter, setSalesDivisionFilter, productFilter,
    setProductFilter, searchProduct, setSearchProduct, searchProject, setSearchProject, searchSalesName,
    setSearchSalesName, filterYear, setFilterYear, filterStatus, setFilterStatus, currentPage, setCurrentPage,
  };
}
