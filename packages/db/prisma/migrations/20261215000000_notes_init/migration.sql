-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE notes.family_membership (
  family_id      uuid    NOT NULL,
  user_id        uuid    NOT NULL,
  source_version integer NOT NULL CHECK (source_version >= 1),
  is_member      boolean NOT NULL,
  PRIMARY KEY (family_id, user_id)
);
SELECT public.offgrid_declare_scope('notes', 'family_membership', 'family');

CREATE POLICY family_membership_own_rows ON notes.family_membership
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE FUNCTION notes.is_family_member(p_family_id uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $fn$
    SELECT EXISTS (
      SELECT 1 FROM notes.family_membership
       WHERE family_id = p_family_id
         AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND is_member
    );
  $fn$;
REVOKE ALL ON FUNCTION notes.is_family_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION notes.is_family_member(uuid) TO offgrid_app;

CREATE TABLE notes.folder (
  folder_id  uuid        PRIMARY KEY,
  parent_id  uuid,
  family_id  uuid,
  user_id    uuid,
  owner_id   uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  name       text        NOT NULL CHECK (
    char_length(name) BETWEEN 1 AND 255
    AND name !~ '[/\\]'
    AND name NOT IN ('.', '..')
  ),
  version    integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CHECK (parent_id IS NULL OR parent_id <> folder_id),
  UNIQUE (folder_id, owner_id),
  FOREIGN KEY (parent_id, owner_id) REFERENCES notes.folder (folder_id, owner_id)
);
SELECT public.offgrid_declare_scope('notes', 'folder', 'family-or-user');
CREATE UNIQUE INDEX folder_name_per_parent_idx
  ON notes.folder (owner_id, COALESCE(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  WHERE deleted_at IS NULL;
CREATE INDEX folder_children_idx ON notes.folder (owner_id, parent_id);
CREATE INDEX folder_deleted_at_idx ON notes.folder (deleted_at) WHERE deleted_at IS NOT NULL;

CREATE TABLE notes.note (
  note_id    uuid        PRIMARY KEY,
  folder_id  uuid,
  family_id  uuid,
  user_id    uuid,
  owner_id   uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  title      text        NOT NULL DEFAULT '' CHECK (char_length(title) <= 200),
  content    text        NOT NULL DEFAULT '' CHECK (char_length(content) <= 200000),
  color      text        CHECK (color IN ('blue', 'teal', 'green', 'amber', 'rose', 'violet')),
  pinned     boolean     NOT NULL DEFAULT false,
  archived   boolean     NOT NULL DEFAULT false,
  version    integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (note_id, owner_id),
  FOREIGN KEY (folder_id, owner_id) REFERENCES notes.folder (folder_id, owner_id)
);
SELECT public.offgrid_declare_scope('notes', 'note', 'family-or-user');
CREATE INDEX note_list_idx ON notes.note (owner_id, archived, pinned DESC, updated_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX note_folder_idx ON notes.note (folder_id) WHERE folder_id IS NOT NULL;
CREATE INDEX note_deleted_at_idx ON notes.note (deleted_at) WHERE deleted_at IS NOT NULL;

CREATE TABLE notes.note_tag (
  note_id   uuid NOT NULL,
  tag       text NOT NULL CHECK (tag ~ '^[a-z0-9_-]{1,50}$'),
  family_id uuid,
  user_id   uuid,
  owner_id  uuid GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  PRIMARY KEY (note_id, tag),
  FOREIGN KEY (note_id, owner_id) REFERENCES notes.note (note_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('notes', 'note_tag', 'family-or-user');
CREATE INDEX note_tag_owner_tag_idx ON notes.note_tag (owner_id, tag);

CREATE TABLE notes.note_mention (
  note_id           uuid        NOT NULL,
  mentioned_user_id uuid        NOT NULL,
  family_id         uuid,
  user_id           uuid,
  owner_id          uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  created_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (note_id, mentioned_user_id),
  FOREIGN KEY (note_id, owner_id) REFERENCES notes.note (note_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('notes', 'note_mention', 'family-or-user');
CREATE INDEX note_mention_user_idx ON notes.note_mention (mentioned_user_id);

CREATE POLICY folder_family_member_access ON notes.folder
  FOR ALL
  USING (family_id IS NOT NULL AND notes.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND notes.is_family_member(family_id));

CREATE POLICY note_family_member_access ON notes.note
  FOR ALL
  USING (family_id IS NOT NULL AND notes.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND notes.is_family_member(family_id));

CREATE POLICY note_tag_family_member_access ON notes.note_tag
  FOR ALL
  USING (family_id IS NOT NULL AND notes.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND notes.is_family_member(family_id));

CREATE POLICY note_mention_family_member_access ON notes.note_mention
  FOR ALL
  USING (family_id IS NOT NULL AND notes.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND notes.is_family_member(family_id));
