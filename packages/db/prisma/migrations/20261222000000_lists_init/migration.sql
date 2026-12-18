-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE lists.family_membership (
  family_id      uuid    NOT NULL,
  user_id        uuid    NOT NULL,
  source_version integer NOT NULL CHECK (source_version >= 1),
  is_member      boolean NOT NULL,
  PRIMARY KEY (family_id, user_id)
);
SELECT public.offgrid_declare_scope('lists', 'family_membership', 'family');

CREATE POLICY family_membership_own_rows ON lists.family_membership
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE FUNCTION lists.is_family_member(p_family_id uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $fn$
    SELECT EXISTS (
      SELECT 1 FROM lists.family_membership
       WHERE family_id = p_family_id
         AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND is_member
    );
  $fn$;
REVOKE ALL ON FUNCTION lists.is_family_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lists.is_family_member(uuid) TO offgrid_app;

CREATE TABLE lists.list (
  list_id    uuid        PRIMARY KEY,
  family_id  uuid,
  user_id    uuid,
  owner_id   uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  title      text        NOT NULL DEFAULT '' CHECK (char_length(title) <= 200),
  list_type  text        NOT NULL CHECK (list_type IN ('general', 'shopping')),
  archived   boolean     NOT NULL DEFAULT false,
  version    integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
SELECT public.offgrid_declare_scope('lists', 'list', 'family-or-user');
CREATE INDEX list_list_idx ON lists.list (owner_id, archived, updated_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX list_deleted_at_idx ON lists.list (deleted_at) WHERE deleted_at IS NOT NULL;

CREATE POLICY list_family_member_access ON lists.list
  FOR ALL
  USING (family_id IS NOT NULL AND lists.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND lists.is_family_member(family_id));
