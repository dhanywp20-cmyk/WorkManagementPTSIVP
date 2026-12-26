-- Catatan audit modul Incentive hanya terbaca oleh petugas Incentive dan pencatatnya.
-- Syarat: fungsi public.akses_insentif_input(). Pembatalan: sql/rollback/rollback-090.sql.

drop policy if exists audit_trail_insentif_terbatas on public.audit_trail;
create policy audit_trail_insentif_terbatas on public.audit_trail
  as restrictive for select
  using (
    lower(module) not like 'incentive%'
    or user_id = (select public.jwt_claim('sub'))
    or (select public.akses_insentif_input())
  );
