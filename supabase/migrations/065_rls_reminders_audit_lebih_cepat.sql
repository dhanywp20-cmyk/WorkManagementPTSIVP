-- RLS reminders dan audit_trail dievaluasi satu kali per query.

alter policy rm_select on public.reminders using (
  boleh_lihat_baris(sales_user_id, sales_name, sales_division, created_by)
  or assign_user_id = (select jwt_user_id())
  or assigned_to = (select jwt_claim('username'))
  or internal_sales_id = (select jwt_user_id())
  or internal_sales_id_2 = (select jwt_user_id())
  or ((select akses_insentif()) = any (array['input','penuh']) and category = any ((select kategori_insentif_db())::text[]))
  or pernah_dapat_bagian_insentif(id)
);

alter policy audit_trail_baca on public.audit_trail using (
  (select jwt_claim('sub')) <> '' and (
    (select lingkup_semua())
    or (select admin_atau_full_access())
    or (select pimpinan_lihat_semua())
    or user_id = (select jwt_claim('sub'))
    or (module = 'project' and target_id in (select p.id::text from public.project_requests p))
    or (module in ('reminder', 'reminder-schedule') and target_id in (select r.id::text from public.reminders r))
    or (module = 'ticket' and target_id in (select t.id::text from public.tickets t))
  )
);
