-- Role team hanya dapat mengubah data yang ditugaskan kepadanya.

DROP POLICY IF EXISTS tk_update ON public.tickets;
CREATE POLICY tk_update ON public.tickets
  FOR UPDATE TO anon, authenticated
  USING (public.admin_atau_full_access() OR assign_name = jwt_full_name())
  WITH CHECK (public.admin_atau_full_access() OR assign_name = jwt_full_name());

DROP POLICY IF EXISTS pr_update ON public.project_requests;
CREATE POLICY pr_update ON public.project_requests
  FOR UPDATE TO anon, authenticated
  USING (
    public.admin_atau_full_access()
    OR requester_id::text = jwt_claim('sub')
    OR sales_name = jwt_full_name()
    OR assign_name = jwt_full_name()
    OR ivp_assignee = jwt_full_name()
  )
  WITH CHECK (
    public.admin_atau_full_access()
    OR requester_id::text = jwt_claim('sub')
    OR sales_name = jwt_full_name()
    OR assign_name = jwt_full_name()
    OR ivp_assignee = jwt_full_name()
  );

DROP POLICY IF EXISTS pp_write ON public.progress_projects;
CREATE POLICY pp_insert ON public.progress_projects
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.admin_atau_full_access() OR sales_name = jwt_full_name());
CREATE POLICY pp_update ON public.progress_projects
  FOR UPDATE TO anon, authenticated
  USING (public.admin_atau_full_access() OR sales_name = jwt_full_name())
  WITH CHECK (public.admin_atau_full_access() OR sales_name = jwt_full_name());
CREATE POLICY pp_delete ON public.progress_projects
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

DROP POLICY IF EXISTS pi_write ON public.progress_issues;
CREATE POLICY pi_insert ON public.progress_issues
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.admin_atau_full_access() OR pic = jwt_full_name());
CREATE POLICY pi_update ON public.progress_issues
  FOR UPDATE TO anon, authenticated
  USING (public.admin_atau_full_access() OR pic = jwt_full_name())
  WITH CHECK (public.admin_atau_full_access() OR pic = jwt_full_name());
CREATE POLICY pi_delete ON public.progress_issues
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

DROP POLICY IF EXISTS pl_update ON public.progress_locations;
CREATE POLICY pl_update ON public.progress_locations
  FOR UPDATE TO anon, authenticated
  USING (public.admin_atau_full_access() OR sales_name = jwt_full_name() OR pic = jwt_full_name())
  WITH CHECK (public.admin_atau_full_access() OR sales_name = jwt_full_name() OR pic = jwt_full_name());
DROP POLICY IF EXISTS pl_delete ON public.progress_locations;
CREATE POLICY pl_delete ON public.progress_locations
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

DROP POLICY IF EXISTS pc_write ON public.progress_components;
CREATE POLICY pc_insert ON public.progress_components
  FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM progress_locations l WHERE l.id = progress_components.location_id
      AND (public.admin_atau_full_access() OR l.sales_name = jwt_full_name() OR l.pic = jwt_full_name())
  ));
CREATE POLICY pc_update ON public.progress_components
  FOR UPDATE TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM progress_locations l WHERE l.id = progress_components.location_id
      AND (public.admin_atau_full_access() OR l.sales_name = jwt_full_name() OR l.pic = jwt_full_name())
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM progress_locations l WHERE l.id = progress_components.location_id
      AND (public.admin_atau_full_access() OR l.sales_name = jwt_full_name() OR l.pic = jwt_full_name())
  ));
CREATE POLICY pc_delete ON public.progress_components
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());
