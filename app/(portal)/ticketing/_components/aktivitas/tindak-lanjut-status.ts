import { supabase } from '@/lib/supabase/klien';
import type { OverdueSetting, Ticket } from '../shared';
import type { IsianAktivitas } from '../tiket-baru/form-awal-tiket';

const HARI_MS = 86400000;

export async function perpanjangTenggat(ticketId: string, hari: number, username: string, berlaku?: OverdueSetting) {
  const isian = { due_date: new Date(Date.now() + hari * HARI_MS).toISOString(), due_hours: null, set_by: username };
  const { data: tersimpan, error } = berlaku
    ? await supabase.from("overdue_settings").update(isian).eq("id", berlaku.id).select("id")
    : await supabase.from("overdue_settings").insert([{ ticket_id: ticketId, ...isian }]).select("id");
  if (error) throw error;
  if (!tersimpan || tersimpan.length === 0) throw new Error("ditolak sistem");
}

function waktuOnsite(isian: IsianAktivitas) {
  if (isian.onsite_use_schedule && isian.onsite_schedule_date) {
    return { due_date: isian.onsite_schedule_date, due_time: `${isian.onsite_schedule_hour}:${isian.onsite_schedule_minute}` };
  }
  const kini = new Date();
  return {
    due_date: kini.toISOString().split("T")[0],
    due_time: `${String(kini.getHours()).padStart(2, "0")}:${String(kini.getMinutes()).padStart(2, "0")}`,
  };
}

export async function buatJadwalOnsite(ticket: Ticket, isian: IsianAktivitas, username: string) {
  const { data: sudahAda } = await supabase.from('reminders')
    .select('id').eq('ticket_id', ticket.id).neq('status', 'done').limit(1);
  if (sudahAda && sudahAda.length > 0) return;

  const { data: pengguna } = await supabase.from("users").select("full_name, username").eq("username", username).single();
  const { due_date, due_time } = waktuOnsite(isian);
  await supabase.from("reminders").insert([{
    project_name: ticket.project_name,
    description: `[AUTO dari Ticketing] Issue: ${ticket.issue_case}${ticket.product ? ` | Product: ${ticket.product}` : ""}`,
    assigned_to: username,
    assign_name: pengguna?.full_name || username,
    due_date,
    due_time,
    priority: "high",
    status: "pending",
    repeat: "none",
    category: "Troubleshooting",
    sales_name: ticket.sales_name || "",
    sales_division: ticket.sales_division || "",
    address: ticket.address || "",
    pic_name: ticket.customer_phone || "",
    pic_phone: "",
    product: ticket.product || ticket.sn_unit || "",
    created_by: username,
    ticket_id: ticket.id,
    notes: `Ticket ID: ${ticket.id} | Project: ${ticket.project_name} | Dibuat otomatis dari Platform Ticketing saat status Onsite dijadwalkan`,
  }]);
}
