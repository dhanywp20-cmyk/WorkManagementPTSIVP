-- Request Schedule: ubah oleh setiap pihak yang terlibat pada jadwal.

DROP POLICY IF EXISTS rm_update ON public.reminders;
CREATE POLICY rm_update ON public.reminders
  FOR UPDATE TO anon, authenticated
  USING (
    public.admin_atau_full_access()
    OR sales_user_id = jwt_user_id()
    OR sales_name = jwt_full_name()
    OR created_by = jwt_claim('username')
    OR assign_user_id = jwt_user_id()
    OR assigned_to = jwt_claim('username')
    OR assign_name = jwt_full_name()
    OR assigned_supervisor_id = jwt_user_id()
    OR internal_sales_id = jwt_user_id()
    OR internal_sales_id_2 = jwt_user_id()
  )
  WITH CHECK (
    public.admin_atau_full_access()
    OR sales_user_id = jwt_user_id()
    OR sales_name = jwt_full_name()
    OR created_by = jwt_claim('username')
    OR assign_user_id = jwt_user_id()
    OR assigned_to = jwt_claim('username')
    OR assign_name = jwt_full_name()
    OR assigned_supervisor_id = jwt_user_id()
    OR internal_sales_id = jwt_user_id()
    OR internal_sales_id_2 = jwt_user_id()
  );
