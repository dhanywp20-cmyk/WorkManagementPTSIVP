'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';
import type { User, TeamMember, Ticket, OverdueSetting } from '../shared';
import { supabase, supabaseServices } from '@/lib/supabase/klien';
import { pesanGalat } from '@/lib/galat/pesan';
import { catatanOtomatis, galatIsian, galatLampiran } from '../aktivitas/periksa-aktivitas';
import { buatJadwalOnsite, perpanjangTenggat } from '../aktivitas/tindak-lanjut-status';
import { kirimKeServices } from '../aktivitas/kirim-ke-services';
import { unggahLampiran } from '../aktivitas/unggah-lampiran';
import { hitungIssueTerbuka } from '../detail/issue-tambahan';
import { formAktivitasAwal } from '../tiket-baru/form-awal-tiket';

export interface TambahAktivitasKonteks {
  currentUser: User | null;
  fetchData: (userOverride?: User | null, silent?: boolean) => Promise<void>;
  fetchOverdueSettings: () => Promise<void>;
  getOverdueSetting: (ticketId: string) => OverdueSetting | undefined;
  kabarkanTicketSelesai: (t: Ticket, catatan: string) => Promise<void>;
  notify: (type: "success" | "error", msg: string) => void;
  selectedTicket: Ticket | null;
  setLoadingMessage: Dispatch<SetStateAction<string>>;
  setSelectedTicket: Dispatch<SetStateAction<Ticket | null>>;
  setShowLoadingPopup: Dispatch<SetStateAction<boolean>>;
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  setUploading: Dispatch<SetStateAction<boolean>>;
  teamMembers: TeamMember[];
  tutupJadwalTicket: (t: Ticket, jadi: "done" | "cancelled") => Promise<void>;
}

export function useTambahAktivitas({
  currentUser, fetchData, fetchOverdueSettings, getOverdueSetting, kabarkanTicketSelesai, notify, selectedTicket,
  setLoadingMessage, setSelectedTicket, setShowLoadingPopup, setTickets, setUploading, teamMembers,
  tutupJadwalTicket,
}: TambahAktivitasKonteks) {
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [newActivity, setNewActivity] = useState(formAktivitasAwal());

  const unggahSemua = async (timServices: boolean) => {
    const lampiran = { file_url: "", file_name: "", photo_url: "", photo_name: "" };
    if (newActivity.file) {
      setLoadingMessage("Mengunggah berkas PDF...");
      const { url, name } = await unggahLampiran(newActivity.file, 'PDF', timServices);
      lampiran.file_url = url; lampiran.file_name = name;
    }
    if (newActivity.photo) {
      setLoadingMessage("Mengunggah foto...");
      const { url, name } = await unggahLampiran(newActivity.photo, 'foto', timServices);
      lampiran.photo_url = url; lampiran.photo_name = name;
    }
    return lampiran;
  };

  const simpanStatusServices = async (ticket: Ticket, catatan: string) => {
    const status = newActivity.new_status;
    const perubahan = { ...(newActivity.sn_unit && { sn_unit: newActivity.sn_unit }), services_status: status };
    const { error: svcErr } = await supabaseServices.from("tickets").update(perubahan).eq("id", ticket.id);
    if (svcErr) throw new Error(`Gagal memperbarui ticket di basis data Services: ${svcErr.message}`);
    const { error: ptsErr } = await supabase.from("tickets").update({ services_status: status }).eq("id", ticket.id);
    if (ptsErr) notify("error", `Status tersimpan di Services, tapi gagal disalin ke PTS: ${ptsErr.message}. Refresh lalu ulangi.`);
    if (status === "Solved") void kabarkanTicketSelesai(ticket, catatan);
  };

  const perpanjangBilaDiminta = async (ticket: Ticket) => {
    const hari = parseInt(newActivity.extend_days || "0", 10);
    if (!(hari > 0)) return;
    try {
      await perpanjangTenggat(ticket.id, hari, currentUser?.username || "", getOverdueSetting(ticket.id));
      await fetchOverdueSettings();
    } catch (e) {
      notify("error", `Status & catatan tersimpan, tapi perpanjangan overdue ${hari} hari GAGAL disimpan (${pesanGalat(e)}). Minta admin memperpanjang.`);
    }
  };

  const simpanStatusPTS = async (ticket: Ticket, catatan: string, catatanSaja: boolean) => {
    const status = newActivity.new_status;
    const perubahan: Partial<Pick<Ticket, 'sn_unit' | 'status' | 'current_team' | 'services_status'>> = {
      ...(newActivity.sn_unit && { sn_unit: newActivity.sn_unit }),
      status: status as Ticket['status'],
    };
    if (newActivity.assign_to_services) {
      const { galat } = await kirimKeServices(ticket, newActivity.notes);
      if (galat) {
        notify("error", `Catatan tersimpan, tapi ticket GAGAL dikirim ke Team Services (${galat}). Ticket masih di PTS. Coba assign ulang.`);
      } else {
        perubahan.current_team = "Team Services";
        perubahan.services_status = "Waiting Approval";
      }
    }

    const { data: terubah, error } = await supabase.from("tickets").update(perubahan).eq("id", ticket.id).select("id");
    if (error) throw new Error(`Gagal memperbarui ticket: ${error.message}`);
    if (!terubah || terubah.length === 0) {
      throw new Error("Catatan tersimpan, tapi status ticket TIDAK berubah (ditolak sistem). Refresh lalu ulangi, atau hubungi admin.");
    }

    if (status === "Solved") {
      void kabarkanTicketSelesai(ticket, catatan);
      void tutupJadwalTicket(ticket, 'done');
    }
    if (status === "Pending Action") await perpanjangBilaDiminta(ticket);
    if (status === "Onsite" && !catatanSaja) {
      await buatJadwalOnsite(ticket, newActivity, currentUser?.username || "").catch(() => {});
    }
  };

  const tampilkanHasil = (ticketId: string, timServices: boolean, log: Record<string, unknown>) => {
    const status = newActivity.new_status;
    const statusBaru = (t: Ticket) => ({
      status: (timServices ? t.status : status) as Ticket['status'],
      services_status: timServices ? status : t.services_status,
    });
    const logSementara = { ...log, id: `tmp-${Date.now()}`, created_at: new Date().toISOString() } as NonNullable<Ticket['activity_logs']>[number];
    setSelectedTicket(prev => prev && prev.id === ticketId ? {
      ...prev,
      ...statusBaru(prev),
      sn_unit: newActivity.sn_unit || prev.sn_unit,
      activity_logs: [logSementara, ...(prev.activity_logs || [])],
    } : prev);
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, ...statusBaru(t) } : t));
    setNewActivity({ ...formAktivitasAwal(), handler_name: newActivity.handler_name });
  };

  const addActivity = async () => {
    if (!selectedTicket) { notify("error", "Belum ada ticket yang dipilih."); return; }
    const username = (currentUser?.username || "").toLowerCase();
    const teamType = teamMembers.find((m) => (m.username || "").toLowerCase() === username)?.team_type || "Team PTS IVP";
    const timServices = teamType === "Team Services";
    const catatanSaja = !timServices && newActivity.new_status === selectedTicket.status;

    const galat = galatIsian(selectedTicket, newActivity, timServices);
    if (galat) { notify("error", galat); return; }
    if (!timServices && newActivity.new_status === "Solved") {
      const terbuka = await hitungIssueTerbuka(selectedTicket.id);
      if (terbuka > 0) {
        notify("error", `Masih ada ${terbuka} issue tambahan yang belum Solved. Selesaikan terlebih dahulu di section Issue / Kasus.`);
        return;
      }
    }
    const galatBerkas = galatLampiran(newActivity);
    if (galatBerkas) { notify("error", galatBerkas); return; }

    try {
      setUploading(true);
      setShowLoadingPopup(true);
      setLoadingMessage("Memperbarui status ticket...");
      const lampiran = await unggahSemua(timServices);

      setLoadingMessage("Menyimpan catatan aktivitas...");
      const otomatis = catatanOtomatis(newActivity, timServices, catatanSaja);
      const log = {
        ticket_id: selectedTicket.id,
        handler_name: newActivity.handler_name,
        handler_username: currentUser?.username || "",
        action_taken: otomatis === null ? newActivity.action_taken || "" : "",
        notes: otomatis ?? newActivity.notes,
        new_status: newActivity.new_status,
        team_type: teamType,
        assigned_to_services: newActivity.assign_to_services || false,
        ...lampiran,
      };
      const { error } = await (timServices ? supabaseServices : supabase).from("activity_logs").insert([log]).select();
      if (error) throw new Error(`Gagal menyimpan ke basis data: ${error.message}`);

      setLoadingMessage("Memperbarui status ticket...");
      if (timServices) await simpanStatusServices(selectedTicket, log.notes || "");
      else await simpanStatusPTS(selectedTicket, log.notes || "", catatanSaja);

      tampilkanHasil(selectedTicket.id, timServices, log);
      await fetchData();
      setLoadingMessage("✅ Status berhasil diperbarui.");
      setTimeout(() => { setShowLoadingPopup(false); setUploading(false); setShowUpdateForm(false); }, 1500);
    } catch (err) {
      setShowLoadingPopup(false);
      setUploading(false);
      notify("error", "Error: " + pesanGalat(err));
    }
  };
  return { addActivity, showUpdateForm, setShowUpdateForm, newActivity, setNewActivity };
}
