import { pesanGalat } from '@/lib/galat/pesan';
import { supabaseServices } from '@/lib/supabase/klien';
import type { Ticket } from '../shared';

const PENANGANAN = { services_status: "Waiting Approval", current_team: "Team Services" };

async function salinTicket(ticket: Ticket) {
  const { data: sudahAda, error: galatCek } = await supabaseServices.from("tickets").select("id").eq("id", ticket.id).maybeSingle();
  if (galatCek) throw galatCek;
  if (sudahAda) {
    const { error } = await supabaseServices.from("tickets").update(PENANGANAN).eq("id", ticket.id);
    if (error) throw error;
    return;
  }
  const { error } = await supabaseServices.from("tickets").insert([{
    id: ticket.id,
    pts_ticket_id: ticket.id,
    project_name: ticket.project_name,
    address: ticket.address || null,
    customer_phone: ticket.customer_phone || null,
    sales_name: ticket.sales_name || null,
    sales_division: ticket.sales_division || null,
    sn_unit: ticket.sn_unit || null,
    product: ticket.product || null,
    issue_case: ticket.issue_case,
    description: ticket.description || null,
    assign_name: "Admin Team Services",
    date: ticket.date,
    status: "Waiting Approval",
    ...PENANGANAN,
    created_by: ticket.created_by || null,
  }]);
  if (error) throw error;
}

async function beritahuAdminServices(ticket: Ticket, catatan: string) {
  try {
    await fetch("/api/services/notify-admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        project_name: ticket.project_name,
        issue_case: ticket.issue_case,
        product: ticket.product,
        sn_unit: ticket.sn_unit,
        customer_phone: ticket.customer_phone,
        sales_name: ticket.sales_name,
        catatan,
      }),
    });
  } catch {  }
}

export async function kirimKeServices(ticket: Ticket, catatan: string): Promise<{ galat: string | null }> {
  try {
    await salinTicket(ticket);
  } catch (e) {
    return { galat: pesanGalat(e) ?? "penyebab tidak diketahui" };
  }
  await beritahuAdminServices(ticket, catatan);
  return { galat: null };
}
