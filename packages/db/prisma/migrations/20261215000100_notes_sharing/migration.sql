-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE notes.note_share_counter (
  note_id             uuid    NOT NULL,
  shared_with_user_id uuid    NOT NULL,
  family_id           uuid,
  user_id             uuid,
  owner_id            uuid    GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  last_version        integer NOT NULL CHECK (last_version >= 1),
  PRIMARY KEY (note_id, shared_with_user_id),
  FOREIGN KEY (note_id, owner_id) REFERENCES notes.note (note_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('notes', 'note_share_counter', 'family-or-user');

CREATE POLICY note_share_counter_family_member_access ON notes.note_share_counter
  FOR ALL
  USING (family_id IS NOT NULL AND notes.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND notes.is_family_member(family_id));

CREATE TABLE notes.note_share (
  note_id             uuid        NOT NULL,
  shared_with_user_id uuid        NOT NULL,
  access_type         text        NOT NULL CHECK (access_type IN ('view', 'edit')),
  shared_by_user_id   uuid        NOT NULL,
  family_id           uuid,
  user_id             uuid,
  owner_id            uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  version             integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (note_id, shared_with_user_id),
  FOREIGN KEY (note_id, owner_id) REFERENCES notes.note (note_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('notes', 'note_share', 'family-or-user');
CREATE INDEX note_share_shared_with_idx ON notes.note_share (shared_with_user_id);

-- The version of a share comes from note_share_counter, which is kept when a share is
-- deleted and goes away only with the note, so a delete and a new share of the same pair
-- keep counting upwards. Both run with the rights of the caller.
CREATE FUNCTION notes.assign_note_share_version() RETURNS trigger
  LANGUAGE plpgsql
  AS $fn$
  BEGIN
    IF TG_OP = 'UPDATE' THEN
      IF NEW.note_id <> OLD.note_id
         OR NEW.shared_with_user_id <> OLD.shared_with_user_id
         OR NEW.family_id IS DISTINCT FROM OLD.family_id
         OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
        RAISE EXCEPTION 'the note, the person and the owner of a share cannot change'
          USING ERRCODE = '42501';
      END IF;
      IF NEW.access_type = OLD.access_type THEN
        NEW.version := OLD.version;
        RETURN NEW;
      END IF;
      NEW.updated_at := now();
    END IF;
    INSERT INTO notes.note_share_counter (note_id, shared_with_user_id, family_id, user_id, last_version)
    VALUES (NEW.note_id, NEW.shared_with_user_id, NEW.family_id, NEW.user_id, 1)
    ON CONFLICT (note_id, shared_with_user_id)
      DO UPDATE SET last_version = notes.note_share_counter.last_version + 1
    RETURNING last_version INTO NEW.version;
    RETURN NEW;
  END;
  $fn$;

CREATE TRIGGER note_share_assign_version
  BEFORE INSERT OR UPDATE ON notes.note_share
  FOR EACH ROW EXECUTE FUNCTION notes.assign_note_share_version();

-- The only SECURITY DEFINER function of the module (ADR 0054 section 5). A policy on
-- note_share cannot read note without the note policies reading note_share back, and a
-- share must not be writable by the person it names. The function runs as the migration
-- owner, reads one note row without row-level security, takes two ids and returns only a
-- boolean: true when the caller is the owner of a personal note or a member of the family
-- that owns the note, and the target is neither the caller nor already a family member.
CREATE FUNCTION notes.can_insert_note_share(p_note_id uuid, p_shared_with_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = notes, pg_temp
AS $fn$
  SELECT EXISTS (
    SELECT 1
      FROM notes.note n
     WHERE n.note_id = p_note_id
       AND p_shared_with_user_id IS DISTINCT FROM NULLIF(current_setting('app.user_id', true), '')::uuid
       AND (
         (n.user_id IS NOT NULL AND n.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
         OR (
           n.family_id IS NOT NULL
           AND notes.is_family_member(n.family_id)
           AND NOT EXISTS (
             SELECT 1 FROM notes.family_membership m
              WHERE m.family_id = n.family_id
                AND m.user_id = p_shared_with_user_id
                AND m.is_member
           )
         )
       )
  );
$fn$;

REVOKE ALL ON FUNCTION notes.can_insert_note_share(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION notes.can_insert_note_share(uuid, uuid) TO offgrid_app;

DROP POLICY note_share_scope ON notes.note_share;

CREATE POLICY note_share_scope ON notes.note_share
  USING (
    (family_id IS NOT NULL AND family_id = NULLIF(current_setting('app.family_id', true), '')::uuid)
    OR (user_id IS NOT NULL AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  )
  WITH CHECK (
    (
      (family_id IS NOT NULL AND family_id = NULLIF(current_setting('app.family_id', true), '')::uuid)
      OR (user_id IS NOT NULL AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
    )
    AND notes.can_insert_note_share(note_id, shared_with_user_id)
  );

CREATE POLICY note_share_family_member_access ON notes.note_share
  FOR ALL
  USING (family_id IS NOT NULL AND notes.is_family_member(family_id))
  WITH CHECK (
    family_id IS NOT NULL
    AND notes.is_family_member(family_id)
    AND notes.can_insert_note_share(note_id, shared_with_user_id)
  );

CREATE POLICY note_share_sharee_read ON notes.note_share
  FOR SELECT
  USING (shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY note_share_sharee_leave ON notes.note_share
  FOR DELETE
  USING (shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY note_sharee_read ON notes.note
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note.note_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

CREATE POLICY note_sharee_edit ON notes.note
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note.note_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  )
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note.note_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

-- Column grants are per role, not per person, so the limits of a shared editor live in a
-- trigger that compares the old and the new row. The owner and the members of the owning
-- family pass. A person who holds a share on the note may only change title, content,
-- color and updated_at, and must raise the version by exactly 1. Row-level security decides
-- who may update the note at all.
CREATE FUNCTION notes.guard_note_update() RETURNS trigger
  LANGUAGE plpgsql
  AS $fn$
  DECLARE
    caller_user_id uuid := NULLIF(current_setting('app.user_id', true), '')::uuid;
    caller_family_id uuid := NULLIF(current_setting('app.family_id', true), '')::uuid;
  BEGIN
    IF (OLD.user_id IS NOT NULL AND OLD.user_id = caller_user_id)
       OR (OLD.family_id IS NOT NULL
           AND (OLD.family_id = caller_family_id OR notes.is_family_member(OLD.family_id))) THEN
      RETURN NEW;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = OLD.note_id AND s.shared_with_user_id = caller_user_id
    ) THEN
      RETURN NEW;
    END IF;
    IF NEW.note_id <> OLD.note_id
       OR NEW.family_id IS DISTINCT FROM OLD.family_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.folder_id IS DISTINCT FROM OLD.folder_id
       OR NEW.pinned <> OLD.pinned
       OR NEW.archived <> OLD.archived
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
       OR NEW.created_at <> OLD.created_at
       OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'a shared editor may change only the title, the content and the color'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END;
  $fn$;

CREATE TRIGGER note_guard_update
  BEFORE UPDATE ON notes.note
  FOR EACH ROW EXECUTE FUNCTION notes.guard_note_update();

CREATE POLICY note_tag_sharee_read ON notes.note_tag
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note_tag.note_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (SELECT 1 FROM notes.note n WHERE n.note_id = note_tag.note_id)
  );

CREATE POLICY note_tag_sharee_insert ON notes.note_tag
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note_tag.note_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (
      SELECT 1 FROM notes.note n
       WHERE n.note_id = note_tag.note_id
         AND n.family_id IS NOT DISTINCT FROM note_tag.family_id
         AND n.user_id IS NOT DISTINCT FROM note_tag.user_id
    )
  );

CREATE POLICY note_tag_sharee_delete ON notes.note_tag
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note_tag.note_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (SELECT 1 FROM notes.note n WHERE n.note_id = note_tag.note_id)
  );
