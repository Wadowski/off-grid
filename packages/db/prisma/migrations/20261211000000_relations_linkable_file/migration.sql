-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE relations.linkable_file (
  file_id        uuid        PRIMARY KEY,
  family_id      uuid,
  user_id        uuid,
  parent_id      uuid,
  is_folder      boolean     NOT NULL,
  name           text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 255),
  deleted_at     timestamptz,
  source_version integer     NOT NULL CHECK (source_version >= 1),
  CHECK ((family_id IS NULL) <> (user_id IS NULL)),
  CHECK (parent_id IS NULL OR parent_id <> file_id)
);
SELECT public.offgrid_declare_scope('relations', 'linkable_file', 'family-or-user');

CREATE INDEX linkable_file_parent_idx ON relations.linkable_file (parent_id);
CREATE INDEX linkable_file_family_idx ON relations.linkable_file (family_id);
CREATE INDEX linkable_file_user_idx ON relations.linkable_file (user_id);
