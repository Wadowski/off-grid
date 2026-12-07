-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE relations.linkable_note (
  note_id        uuid        PRIMARY KEY,
  family_id      uuid,
  user_id        uuid,
  title          text        NOT NULL CHECK (char_length(title) <= 200),
  folder_id      uuid,
  deleted_at     timestamptz,
  source_version integer     NOT NULL CHECK (source_version >= 1)
);
SELECT public.offgrid_declare_scope('relations', 'linkable_note', 'family-or-user');
CREATE INDEX linkable_note_family_idx ON relations.linkable_note (family_id);
CREATE INDEX linkable_note_user_idx ON relations.linkable_note (user_id);
CREATE INDEX linkable_note_folder_idx ON relations.linkable_note (folder_id);

CREATE TABLE relations.linkable_note_share (
  note_id             uuid        NOT NULL,
  shared_with_user_id uuid        NOT NULL,
  family_id           uuid,
  user_id             uuid,
  access_type         text        NOT NULL CHECK (access_type IN ('view', 'edit')),
  is_removed          boolean     NOT NULL DEFAULT false,
  source_version      integer     NOT NULL CHECK (source_version >= 1),
  PRIMARY KEY (note_id, shared_with_user_id)
);
SELECT public.offgrid_declare_scope('relations', 'linkable_note_share', 'family-or-user');
CREATE INDEX linkable_note_share_shared_with_idx ON relations.linkable_note_share (shared_with_user_id);

CREATE TABLE relations.linkable_note_folder (
  folder_id      uuid        PRIMARY KEY,
  family_id      uuid,
  user_id        uuid,
  parent_id      uuid,
  deleted_at     timestamptz,
  source_version integer     NOT NULL CHECK (source_version >= 1),
  CHECK (parent_id IS NULL OR parent_id <> folder_id)
);
SELECT public.offgrid_declare_scope('relations', 'linkable_note_folder', 'family-or-user');
CREATE INDEX linkable_note_folder_parent_idx ON relations.linkable_note_folder (parent_id);

CREATE POLICY linkable_note_share_sharee_read ON relations.linkable_note_share
  FOR SELECT
  USING (shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY linkable_note_sharee_read ON relations.linkable_note
  FOR SELECT
  USING (EXISTS (
    SELECT 1
      FROM relations.linkable_note_share s
     WHERE s.note_id = linkable_note.note_id
       AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
       AND NOT s.is_removed
  ));

CREATE POLICY linkable_note_folder_sharee_read ON relations.linkable_note_folder
  FOR SELECT
  USING (EXISTS (
    SELECT 1
      FROM relations.linkable_note_share s
     WHERE s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
       AND NOT s.is_removed
       AND s.family_id IS NOT DISTINCT FROM linkable_note_folder.family_id
       AND s.user_id IS NOT DISTINCT FROM linkable_note_folder.user_id
  ));
