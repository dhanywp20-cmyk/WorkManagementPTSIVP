'use client';

import { useRef, useState, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { pesanGalat } from '@/lib/galat/pesan';
import { JEDA_DATA_PENDUKUNG_MS, rentangTiket, type TeamMember, type Ticket, type User } from '../shared';
import { ambilTiketUntuk } from '../data/data-ticket';

type PengingatProject = Record<string, { due_date: string; assign_name: string; assigned_to: string; category: string; warranty_years?: number | null }[]>;

interface DataTicketParams {
  currentUser: User | null;
  filterYearRef: RefObject<string>;
  selectedTicket: Ticket | null;
  setSelectedTicket: Dispatch<SetStateAction<Ticket | null>>;
}

export function useDataTicket({ currentUser, filterYearRef, selectedTicket, setSelectedTicket }: DataTicketParams) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const ticketsRef = useRef(tickets); ticketsRef.current = tickets;
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [projectReminders, setProjectReminders] = useState<PengingatProject>({});
  const [loading, setLoading] = useState(true);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const pendukungDimuat = useRef(0);

  const fetchProjectReminders = async () => {
    try {
      const { data } = await supabase
        .from("reminders")
        .select("project_name, due_date, assign_name, assigned_to, category, warranty_years")
        .in("category", ["Konfigurasi", "Konfigurasi & Training"])
        .eq("status", "done");
      if (!data) return;
      const map: PengingatProject = {};
      data.forEach((r: any) => {
        const key = (r.project_name || "").trim().toLowerCase();
        if (!map[key]) map[key] = [];
        map[key].push({ due_date: r.due_date, assign_name: r.assign_name || "-", assigned_to: r.assigned_to || "-", category: r.category, warranty_years: r.warranty_years ?? null });
      });
      setProjectReminders(map);
    } catch { }
  };

  const fetchData = async (userOverride?: User | null, silent = false) => {
    try {
      if (!silent) setTicketsLoading(true);
      const rentang = rentangTiket(filterYearRef.current);
      const perluPendukung = !silent || Date.now() - pendukungDimuat.current > JEDA_DATA_PENDUKUNG_MS;
      const activeUser = userOverride !== undefined ? userOverride : currentUser;
      const tiketDimuat = ambilTiketUntuk(activeUser, rentang);
      tiketDimuat.catch(() => {  });
      const [membersData, usersData] = perluPendukung ? await Promise.all([
        supabase.from("users").select("id, username, full_name, role, team_type, phone_number, sales_division, allowed_menus, jabatan, bisa_ditugaskan").in("role", ["team", "team_pts"]).order("full_name"),
        supabase.from("users").select("id, username, full_name, role, team_type, phone_number, sales_division, allowed_menus, jabatan, is_internal_sales"),
      ]) : [{ data: null }, { data: null }];
      let anggotaTim: TeamMember[] | null = null;
      if (membersData.data) {
        anggotaTim = (membersData.data as any[]).map((u: any) => ({
          id: u.id,
          name: u.full_name,
          username: u.username,
          photo_url: "",
          role: u.role,
          team_type: u.team_type || "Team PTS IVP",
          phone_number: u.phone_number,
          jabatan: u.jabatan,
          bisa_ditugaskan: u.bisa_ditugaskan,
        }));
      }
      const { tickets: daftarTiket, periksaPilihan } = await tiketDimuat;
      setTickets(daftarTiket);
      if (periksaPilihan && selectedTicket && !daftarTiket.find((t: Ticket) => t.id === selectedTicket.id)) setSelectedTicket(null);
      if (anggotaTim) setTeamMembers(anggotaTim);
      if (usersData.data) setUsers(usersData.data);
      if (!silent) { setLoading(false); setTicketsLoading(false); }
      else { setLoading(false); }
      if (perluPendukung) {
        if (membersData.data && usersData.data) pendukungDimuat.current = Date.now();
        fetchProjectReminders();
      }
    } catch (err) {
      setLoading(false);
      if (!silent) { setTicketsLoading(false); setFetchError(pesanGalat(err) ?? 'Gagal memuat data. Coba refresh halaman.'); }
    }
  };

  return {
    tickets, setTickets, ticketsRef, teamMembers, users, loading, ticketsLoading, fetchError, setFetchError,
    projectReminders, fetchProjectReminders, fetchData,
  };
}
