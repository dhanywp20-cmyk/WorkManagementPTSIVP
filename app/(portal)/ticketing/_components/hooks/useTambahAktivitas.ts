'use client';

import { SERVICES_STATUSES, User, TeamMember, Ticket, OverdueSetting } from '../shared';
import { updateSah, wajibCatatan } from '@/lib/tiket/alur-status';
import { supabase, supabaseServices } from '@/lib/supabase/klien';
import { compressImage } from '@/lib/dokumen/kompres-gambar';
import { pesanGalat } from '@/lib/galat/pesan';
import { hitungIssueTerbuka } from '../detail/issue-tambahan';

export interface TambahAktivitasKonteks {
  currentUser: User | null;
  fetchData: (userOverride?: User | null, silent?: boolean) => Promise<void>;
  fetchOverdueSettings: () => Promise<void>;
  getOverdueSetting: (ticketId: string) => OverdueSetting | undefined;
  kabarkanTicketSelesai: (t: Ticket, catatan: string) => Promise<void>;
  newActivity: { handler_name: string; action_taken: string; notes: string; new_status: string; sn_unit: string; file: File | null; photo: File | null; assign_to_services: boolean; services_assignee: string; onsite_use_schedule: boolean; onsite_schedule_date: string; onsite_schedule_hour: string; onsite_schedule_minute: string; extend_days: string; };
  notify: (type: "success" | "error", msg: string) => void;
  selectedTicket: Ticket | null;
  setLoadingMessage: import("react").Dispatch<import("react").SetStateAction<string>>;
  setNewActivity: import("react").Dispatch<import("react").SetStateAction<{ handler_name: string; action_taken: string; notes: string; new_status: string; sn_unit: string; file: File | null; photo: File | null; assign_to_services: boolean; services_assignee: string; onsite_use_schedule: boolean; onsite_schedule_date: string; onsite_schedule_hour: string; onsite_schedule_minute: string; extend_days: string; }>>;
  setSelectedTicket: import("react").Dispatch<import("react").SetStateAction<Ticket | null>>;
  setShowLoadingPopup: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setShowUpdateForm: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setTickets: import("react").Dispatch<import("react").SetStateAction<Ticket[]>>;
  setUploading: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  teamMembers: TeamMember[];
  tutupJadwalTicket: (t: Ticket, jadi: "done" | "cancelled") => Promise<void>;
}

export function useTambahAktivitas(k: TambahAktivitasKonteks) {
  const { currentUser, fetchData, fetchOverdueSettings, getOverdueSetting, kabarkanTicketSelesai, newActivity, notify, selectedTicket, setLoadingMessage, setNewActivity, setSelectedTicket, setShowLoadingPopup, setShowUpdateForm, setTickets, setUploading, teamMembers, tutupJadwalTicket } = k;
  const addActivity = async () => {
    if (!selectedTicket) { notify("error", "No ticket selected."); return; }
    if (!newActivity.new_status) { notify("error", "Pilih status terlebih dahulu."); return; }
    const SERVICES_SIMPLE = ["Warranty", "Out Of Warranty", "Waiting PO from Sales", "Submit RMA", "Waiting sparepart"];
    const isSvcSimple = teamMembers.find((m) => (m.username || "").toLowerCase() === (currentUser?.username || "").toLowerCase())?.team_type === "Team Services" && SERVICES_SIMPLE.includes(newActivity.new_status);
    const timServices = teamMembers.find((m) => (m.username || "").toLowerCase() === (currentUser?.username || "").toLowerCase())?.team_type === "Team Services";
    const catatanSaja = !timServices && newActivity.new_status === selectedTicket.status;
    const noteOptional = timServices ? isSvcSimple : !wajibCatatan(selectedTicket.status, newActivity.new_status);
    if (!noteOptional && !newActivity.notes.trim()) { notify("error", catatanSaja ? "Isi catatannya terlebih dahulu." : "Notes must be filled."); return; }
    if (!timServices && !updateSah(selectedTicket.status, newActivity.new_status)) {
      notify("error", `Status tidak bisa diubah dari ${selectedTicket.status} ke ${newActivity.new_status}.`); return;
    }
    const member = teamMembers.find((m) => (m.username || "").toLowerCase() === (currentUser?.username || "").toLowerCase());
    const teamType = member?.team_type || "Team PTS IVP";
    const isServicesTeam = teamType === "Team Services";
    const validStatusesPTS = ["Waiting Approval", "Pending", "Call", "Onsite", "In Progress", "Pending Action", "Solved"];
    if (isServicesTeam) {
      if (!(SERVICES_STATUSES as readonly string[]).includes(newActivity.new_status)) { notify("error", "Status tidak valid untuk Team Services."); return; }
    } else {
      if (!catatanSaja && !validStatusesPTS.includes(newActivity.new_status)) { notify("error", "Invalid status."); return; }
      if (newActivity.new_status === "Solved") {
        const terbuka = await hitungIssueTerbuka(selectedTicket.id);
        if (terbuka > 0) { notify("error", `Masih ada ${terbuka} issue tambahan yang belum Solved. Selesaikan terlebih dahulu di section Issue / Kasus.`); return; }
      }
    }
    try {
      setUploading(true);
      setShowLoadingPopup(true);
      setLoadingMessage("Updating ticket status...");
      let fileUrl = "", fileName = "", photoUrl = "", photoName = "";
      const ALLOWED_IMG = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      const MAX_IMG_MB = 5;
      const MAX_PDF_MB = 10;
      if (newActivity.file) {
        if (newActivity.file.type !== 'application/pdf') { notify("error", "File laporan hanya boleh format PDF."); setUploading(false); setShowLoadingPopup(false); return; }
        if (newActivity.file.size > MAX_PDF_MB * 1024 * 1024) { notify("error", `Ukuran PDF maksimal ${MAX_PDF_MB}MB.`); setUploading(false); setShowLoadingPopup(false); return; }
      }
      if (newActivity.photo) {
        if (!ALLOWED_IMG.includes(newActivity.photo.type)) { notify("error", "Foto bukti hanya boleh format JPG, PNG, atau WebP."); setUploading(false); setShowLoadingPopup(false); return; }
        if (newActivity.photo.size > MAX_IMG_MB * 1024 * 1024) { notify("error", `Ukuran foto maksimal ${MAX_IMG_MB}MB.`); setUploading(false); setShowLoadingPopup(false); return; }
      }
      const uploadFileToBucket = async (file: File, folder: string, useServicesDb: boolean = false) => {
        const client = useServicesDb ? supabaseServices : supabase;
        const toUpload = file.type.startsWith('image/') ? await compressImage(file) : file;
        const ext = toUpload.name.split('.').pop()?.toLowerCase() ?? 'bin';
        const filePath = `${folder}/${Date.now()}.${ext}`;
        const { error } = await client.storage.from("ticket-photos").upload(filePath, toUpload, { cacheControl: '31536000' });
        if (error) throw error;
        const { data } = client.storage.from("ticket-photos").getPublicUrl(filePath);
        return { url: data.publicUrl, name: file.name };
      };
      if (newActivity.file) {
        setLoadingMessage("Uploading PDF file...");
        try { const result = await uploadFileToBucket(newActivity.file, "reports", isServicesTeam); fileUrl = result.url; fileName = result.name; } catch (uploadErr) { throw new Error(`Failed to upload PDF: ${pesanGalat(uploadErr)}`); }
      }
      if (newActivity.photo) {
        setLoadingMessage("Uploading photo...");
        try { const result = await uploadFileToBucket(newActivity.photo, "photos", isServicesTeam); photoUrl = result.url; photoName = result.name; } catch (uploadErr) { throw new Error(`Failed to upload photo: ${pesanGalat(uploadErr)}`); }
      }
      setLoadingMessage("Saving activity log...");
      const SVCSS = ["Warranty", "Out Of Warranty", "Waiting PO from Sales", "Submit RMA", "Waiting sparepart"];
      const isSimpleStatusCalc = !catatanSaja && (newActivity.new_status === "Call" || newActivity.new_status === "Onsite");
      const isSvcSimpleCalc = isServicesTeam && SVCSS.includes(newActivity.new_status);
      const onsiteHasSchedule = newActivity.new_status === "Onsite" && newActivity.onsite_use_schedule && newActivity.onsite_schedule_date;
      const svcSimpleNotes: Record<string, string> = {
        Warranty: "Unit masih dalam masa garansi.",
        "Out Of Warranty": "Unit sudah di luar masa garansi.",
        "Waiting PO from Sales": "Menunggu Purchase Order dari Sales.",
        "Submit RMA": "RMA telah disubmit ke vendor.",
        "Waiting sparepart": "Menunggu kedatangan sparepart.",
      };
      let autoNotes = "";
      if (newActivity.new_status === "Call") autoNotes = "Sedang melakukan Call ke customer.";
      else if (newActivity.new_status === "Onsite") {
        if (onsiteHasSchedule) autoNotes = `Dijadwalkan Onsite pada ${newActivity.onsite_schedule_date} pukul ${newActivity.onsite_schedule_hour}:${newActivity.onsite_schedule_minute} WIB.`;
        else autoNotes = "Tim sedang Onsite ke lokasi customer.";
      } else if (isSvcSimpleCalc) autoNotes = svcSimpleNotes[newActivity.new_status] || newActivity.new_status;
      const effectiveStatus = newActivity.new_status;
      const useAutoNotes = isSimpleStatusCalc || isSvcSimpleCalc;
      const activityData: any = {
        ticket_id: selectedTicket.id,
        handler_name: newActivity.handler_name,
        handler_username: currentUser?.username || "",
        action_taken: useAutoNotes ? "" : newActivity.action_taken || "",
        notes: useAutoNotes ? autoNotes : newActivity.notes,
        new_status: effectiveStatus,
        team_type: teamType,
        assigned_to_services: newActivity.assign_to_services || false,
        file_url: fileUrl || "",
        file_name: fileName || "",
        photo_url: photoUrl || "",
        photo_name: photoName || "",
      };
      const activeClient = isServicesTeam ? supabaseServices : supabase;
      const { error: activityError } = await activeClient.from("activity_logs").insert([activityData]).select();
      if (activityError) throw new Error(`Database error: ${activityError.message}`);
      setLoadingMessage("Updating ticket status...");
      const updateData: any = {};
      if (newActivity.sn_unit) updateData.sn_unit = newActivity.sn_unit;
      if (isServicesTeam) {
        updateData.services_status = effectiveStatus;
        const { error: svcErr } = await supabaseServices.from("tickets").update(updateData).eq("id", selectedTicket.id);
        if (svcErr) throw new Error(`Gagal memperbarui ticket di basis data Services: ${svcErr.message}`);
        const { error: ptsErr } = await supabase.from("tickets").update({ services_status: effectiveStatus }).eq("id", selectedTicket.id);
        if (ptsErr) notify("error", `Status tersimpan di Services, tapi gagal disalin ke PTS: ${ptsErr.message}. Refresh lalu ulangi.`);
        if (effectiveStatus === "Solved") {
          void kabarkanTicketSelesai(selectedTicket, useAutoNotes ? autoNotes : (newActivity.notes || ""));
        }
      } else {
        updateData.status = effectiveStatus;
        if (newActivity.assign_to_services) {
          let mirrorBerhasil = true;
          let mirrorPesan = "";
          try {
            const { data: existSvc, error: cekErr } = await supabaseServices.from("tickets").select("id").eq("id", selectedTicket.id).maybeSingle();
            if (cekErr) throw cekErr;
            if (!existSvc) {
              const { error: insErr } = await supabaseServices.from("tickets").insert([{
                id: selectedTicket.id,
                pts_ticket_id: selectedTicket.id,
                project_name: selectedTicket.project_name,
                address: selectedTicket.address || null,
                customer_phone: selectedTicket.customer_phone || null,
                sales_name: selectedTicket.sales_name || null,
                sales_division: selectedTicket.sales_division || null,
                sn_unit: selectedTicket.sn_unit || null,
                product: selectedTicket.product || null,
                issue_case: selectedTicket.issue_case,
                description: selectedTicket.description || null,
                assign_name: "Admin Team Services",
                date: selectedTicket.date,
                status: "Waiting Approval",
                services_status: "Waiting Approval",
                current_team: "Team Services",
                created_by: selectedTicket.created_by || null,
              }]);
              if (insErr) throw insErr;
            } else {
              const { error: updErr } = await supabaseServices.from("tickets").update({
                services_status: "Waiting Approval",
                current_team: "Team Services",
              }).eq("id", selectedTicket.id);
              if (updErr) throw updErr;
            }
          } catch (e) {
            mirrorBerhasil = false;
            mirrorPesan = pesanGalat(e) ?? "penyebab tidak diketahui";
          }

          if (mirrorBerhasil) {
            updateData.current_team = "Team Services";
            updateData.services_status = "Waiting Approval";

            try {
              await fetch("/api/services/notify-admins", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  project_name:   selectedTicket.project_name,
                  issue_case:     selectedTicket.issue_case,
                  product:        selectedTicket.product,
                  sn_unit:        selectedTicket.sn_unit,
                  customer_phone: selectedTicket.customer_phone,
                  sales_name:     selectedTicket.sales_name,
                  catatan:        newActivity.notes,
                }),
              });
            } catch {  }
          } else {
            notify("error", `Catatan tersimpan, tapi ticket GAGAL dikirim ke Team Services (${mirrorPesan}). Ticket masih di PTS. Coba assign ulang.`);
          }
        }

        const { data: terubah, error: updateError } = await supabase.from("tickets").update(updateData).eq("id", selectedTicket.id).select("id");
        if (updateError) throw new Error(`Failed to update ticket: ${updateError.message}`);
        if (!terubah || terubah.length === 0) throw new Error("Catatan tersimpan, tapi status ticket TIDAK berubah (ditolak sistem). Refresh lalu ulangi, atau hubungi admin.");

        if (effectiveStatus === "Solved") {
          void kabarkanTicketSelesai(selectedTicket, useAutoNotes ? autoNotes : (newActivity.notes || ""));
          void tutupJadwalTicket(selectedTicket, 'done');
        }

        if (newActivity.new_status === "Pending Action") {
          const extDays = parseInt(newActivity.extend_days || "0", 10);
          if (extDays > 0) {
            try {
              const newDeadline = new Date(Date.now() + extDays * 86400000).toISOString();
              const existing = getOverdueSetting(selectedTicket.id);
              const isian = { due_date: newDeadline, due_hours: null, set_by: currentUser?.username || "" };
              const { data: tersimpan, error: galatOverdue } = existing
                ? await supabase.from("overdue_settings").update(isian).eq("id", existing.id).select("id")
                : await supabase.from("overdue_settings").insert([{ ticket_id: selectedTicket.id, ...isian }]).select("id");
              if (galatOverdue) throw galatOverdue;
              if (!tersimpan || tersimpan.length === 0) throw new Error("ditolak sistem");
              await fetchOverdueSettings();
            } catch (e) {
              notify("error", `Status & catatan tersimpan, tapi perpanjangan overdue ${extDays} hari GAGAL disimpan (${pesanGalat(e)}). Minta admin memperpanjang.`);
            }
          }
        }

        if (newActivity.new_status === "Onsite" && !catatanSaja) {
          try {
            const { data: sudahAda } = await supabase.from('reminders')
              .select('id').eq('ticket_id', selectedTicket.id).neq('status', 'done').limit(1);
            if (sudahAda && sudahAda.length > 0) throw new Error('sudah ada jadwal terbuka');

            const assignedUsername = currentUser?.username || "";
            const { data: userData } = await supabase
              .from("users")
              .select("full_name, username")
              .eq("username", assignedUsername)
              .single();
            const assignedName = userData?.full_name || assignedUsername;

            const onsiteDueDate = (newActivity.onsite_use_schedule && newActivity.onsite_schedule_date)
              ? newActivity.onsite_schedule_date
              : new Date().toISOString().split("T")[0];
            const onsiteDueTime = (newActivity.onsite_use_schedule && newActivity.onsite_schedule_date)
              ? `${newActivity.onsite_schedule_hour}:${newActivity.onsite_schedule_minute}`
              : `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;

            const reminderPayload = {
              project_name: selectedTicket.project_name,
              description: `[AUTO dari Ticketing] Issue: ${selectedTicket.issue_case}${selectedTicket.product ? ` | Product: ${selectedTicket.product}` : ""}`,
              assigned_to: assignedUsername,
              assign_name: assignedName,
              due_date: onsiteDueDate,
              due_time: onsiteDueTime,
              priority: "high",
              status: "pending",
              repeat: "none",
              category: "Troubleshooting",
              sales_name: selectedTicket.sales_name || "",
              sales_division: selectedTicket.sales_division || "",
              address: selectedTicket.address || "",
              pic_name: selectedTicket.customer_phone || "",
              pic_phone: "",
              product: selectedTicket.product || selectedTicket.sn_unit || "",
              created_by: assignedUsername,
              ticket_id: selectedTicket.id,
              notes: `Ticket ID: ${selectedTicket.id} | Project: ${selectedTicket.project_name} | Dibuat otomatis dari Platform Ticketing saat status Onsite dijadwalkan`,
            };
            await supabase.from("reminders").insert([reminderPayload]);
          } catch { }
        }
      }
      const optimisticLog = { ...activityData, id: `tmp-${Date.now()}`, created_at: new Date().toISOString() };
      setSelectedTicket(prev => prev && prev.id === selectedTicket.id ? {
        ...prev,
        status: isServicesTeam ? prev.status : effectiveStatus,
        services_status: isServicesTeam ? effectiveStatus : prev.services_status,
        sn_unit: newActivity.sn_unit || prev.sn_unit,
        activity_logs: [optimisticLog, ...(prev.activity_logs || [])],
      } : prev);
      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? {
        ...t,
        status: isServicesTeam ? t.status : effectiveStatus,
        services_status: isServicesTeam ? effectiveStatus : t.services_status,
      } : t));
      setNewActivity({
        handler_name: newActivity.handler_name,
        action_taken: "",
        notes: "",
        new_status: "",
        sn_unit: "",
        file: null,
        photo: null,
        assign_to_services: false,
        services_assignee: "",
        onsite_use_schedule: false,
        onsite_schedule_date: "",
        onsite_schedule_hour: "08",
        onsite_schedule_minute: "00",
        extend_days: "",
      });
      await fetchData();
      setLoadingMessage("✅ Status updated successfully.");
      setTimeout(() => { setShowLoadingPopup(false); setUploading(false); setShowUpdateForm(false); }, 1500);
    } catch (err) {
      setShowLoadingPopup(false);
      setUploading(false);
      notify("error", "Error: " + pesanGalat(err));
    }
  };
  return { addActivity };
}
