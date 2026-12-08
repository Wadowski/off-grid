-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE notes.family_member_role (
  family_id      uuid    NOT NULL,
  user_id        uuid    NOT NULL,
  is_admin       boolean NOT NULL,
  source_version integer NOT NULL CHECK (source_version >= 1),
  PRIMARY KEY (family_id, user_id)
);
SELECT public.offgrid_declare_scope('notes', 'family_member_role', 'family');

CREATE POLICY family_member_role_own_rows ON notes.family_member_role
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);
