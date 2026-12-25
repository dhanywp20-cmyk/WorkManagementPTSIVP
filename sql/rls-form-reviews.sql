-- RLS form_reviews.
-- Pembatalan: DROP POLICY fr_baca dan fr_tulis ON form_reviews.

ALTER TABLE form_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_all"             ON form_reviews;
DROP POLICY IF EXISTS "anon_all_form_reviews" ON form_reviews;
DROP POLICY IF EXISTS "guest_own_reviews"     ON form_reviews;
DROP POLICY IF EXISTS fr_baca                 ON form_reviews;
DROP POLICY IF EXISTS fr_tulis                ON form_reviews;

CREATE POLICY fr_baca ON form_reviews
  FOR SELECT TO anon, authenticated
  USING (
    is_progress_admin()
    OR guest_username = jwt_claim('username')
    OR sales_name     = jwt_full_name()
  );

CREATE POLICY fr_tulis ON form_reviews
  FOR ALL TO anon, authenticated
  USING      (is_progress_admin() OR guest_username = jwt_claim('username'))
  WITH CHECK (is_progress_admin() OR guest_username = jwt_claim('username'));

SELECT policyname AS policy, cmd AS perintah, roles
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'form_reviews'
ORDER BY policyname;
