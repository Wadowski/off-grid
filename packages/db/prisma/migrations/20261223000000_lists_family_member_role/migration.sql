-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- The family admin flag of each member, fed by family events, so that a family admin may
-- change or remove a share on a family list (ADR 0054 section 3, applied to lists by ADR 0068).
CREATE TABLE lists.family_member_role (
  family_id      uuid    NOT NULL,
  user_id        uuid    NOT NULL,
  is_admin       boolean NOT NULL,
  source_version integer NOT NULL CHECK (source_version >= 1),
  PRIMARY KEY (family_id, user_id)
);
SELECT public.offgrid_declare_scope('lists', 'family_member_role', 'family');

CREATE POLICY family_member_role_own_rows ON lists.family_member_role
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE FUNCTION lists.is_family_admin(p_family_id uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $fn$
    SELECT EXISTS (
      SELECT 1 FROM lists.family_member_role
       WHERE family_id = p_family_id
         AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND is_admin
    );
  $fn$;
REVOKE ALL ON FUNCTION lists.is_family_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lists.is_family_admin(uuid) TO offgrid_app;
