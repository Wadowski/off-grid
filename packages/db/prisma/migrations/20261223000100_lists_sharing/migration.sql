-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE lists.list ADD CONSTRAINT list_list_id_owner_key UNIQUE (list_id, owner_id);

CREATE TABLE lists.list_access (
  list_id             uuid        NOT NULL,
  shared_with_user_id uuid        NOT NULL,
  access_type         text        NOT NULL CHECK (access_type IN ('view', 'edit')),
  shared_by_user_id   uuid        NOT NULL,
  family_id           uuid,
  user_id             uuid,
  owner_id            uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (list_id, shared_with_user_id),
  FOREIGN KEY (list_id, owner_id) REFERENCES lists.list (list_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('lists', 'list_access', 'family-or-user');
CREATE INDEX list_access_shared_with_idx ON lists.list_access (shared_with_user_id);

-- The only SECURITY DEFINER function of the lists module (ADR 0068 section 1). It reads
-- the list without row-level security, so the sharee read policy on lists.list can read
-- lists.list_access without recursing. It takes two ids and returns a boolean only.
CREATE FUNCTION lists.can_insert_list_share(p_list_id uuid, p_shared_with_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = lists, pg_temp
AS $fn$
  SELECT EXISTS (
    SELECT 1
      FROM lists.list l
     WHERE l.list_id = p_list_id
       AND l.deleted_at IS NULL
       AND p_shared_with_user_id IS DISTINCT FROM NULLIF(current_setting('app.user_id', true), '')::uuid
       AND (
         (l.user_id IS NOT NULL AND l.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
         OR (
           l.family_id IS NOT NULL
           AND lists.is_family_member(l.family_id)
           AND NOT EXISTS (
             SELECT 1 FROM lists.family_membership m
              WHERE m.family_id = l.family_id
                AND m.user_id = p_shared_with_user_id
                AND m.is_member
           )
         )
       )
  );
$fn$;

REVOKE ALL ON FUNCTION lists.can_insert_list_share(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lists.can_insert_list_share(uuid, uuid) TO offgrid_app;

DROP POLICY list_access_scope ON lists.list_access;

CREATE POLICY list_access_read ON lists.list_access
  FOR SELECT
  USING (
    shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR (family_id IS NOT NULL AND lists.is_family_member(family_id))
  );

CREATE POLICY list_access_insert ON lists.list_access
  FOR INSERT
  WITH CHECK (
    shared_by_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    AND (
      user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
      OR (family_id IS NOT NULL AND lists.is_family_member(family_id))
    )
    AND lists.can_insert_list_share(list_id, shared_with_user_id)
  );

CREATE POLICY list_access_update ON lists.list_access
  FOR UPDATE
  USING (
    shared_by_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR (family_id IS NOT NULL AND lists.is_family_admin(family_id))
  )
  WITH CHECK (
    shared_by_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR (family_id IS NOT NULL AND lists.is_family_admin(family_id))
  );

CREATE POLICY list_access_delete ON lists.list_access
  FOR DELETE
  USING (
    shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR shared_by_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    OR (family_id IS NOT NULL AND lists.is_family_admin(family_id))
  );

-- A share on a family list whose sharer has left the family is deleted by the family
-- membership subscriber, which runs with this context and touches family rows only.
-- PostgreSQL requires the target row to be visible under a SELECT policy for DELETE, so the
-- cleanup context also reads family rows (and only family rows).
CREATE POLICY list_access_former_member_cleanup_read ON lists.list_access
  FOR SELECT
  USING (family_id IS NOT NULL AND current_setting('app.lists_former_member_cleanup', true) = 'on');

CREATE POLICY list_access_former_member_cleanup ON lists.list_access
  FOR DELETE
  USING (family_id IS NOT NULL AND current_setting('app.lists_former_member_cleanup', true) = 'on');

-- The identity of a share (list, person, owner, sharer) never changes; only the access
-- type does, and the row is stamped with updated_at.
CREATE FUNCTION lists.guard_list_access_update() RETURNS trigger
  LANGUAGE plpgsql
  AS $fn$
  BEGIN
    IF NEW.list_id <> OLD.list_id
       OR NEW.shared_with_user_id <> OLD.shared_with_user_id
       OR NEW.shared_by_user_id <> OLD.shared_by_user_id
       OR NEW.family_id IS DISTINCT FROM OLD.family_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'the list, the person, the sharer and the owner of a share cannot change'
        USING ERRCODE = '42501';
    END IF;
    IF NEW.access_type <> OLD.access_type THEN
      NEW.updated_at := now();
    END IF;
    RETURN NEW;
  END;
  $fn$;

CREATE TRIGGER list_access_guard_update
  BEFORE UPDATE ON lists.list_access
  FOR EACH ROW EXECUTE FUNCTION lists.guard_list_access_update();

CREATE POLICY list_sharee_read ON lists.list
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list.list_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

CREATE POLICY list_sharee_edit ON lists.list
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  )
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

-- Column grants are per role, not per person, so the limits of a shared editor live in a
-- trigger. The owner and the members of the owning family pass. A person who holds a share
-- may change only the title, and must raise the version by exactly 1.
CREATE FUNCTION lists.guard_list_update() RETURNS trigger
  LANGUAGE plpgsql
  AS $fn$
  DECLARE
    caller_user_id uuid := NULLIF(current_setting('app.user_id', true), '')::uuid;
  BEGIN
    IF (OLD.user_id IS NOT NULL AND OLD.user_id = caller_user_id)
       OR (OLD.family_id IS NOT NULL AND lists.is_family_member(OLD.family_id)) THEN
      RETURN NEW;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = OLD.list_id AND s.shared_with_user_id = caller_user_id
    ) THEN
      RETURN NEW;
    END IF;
    IF NEW.list_id <> OLD.list_id
       OR NEW.family_id IS DISTINCT FROM OLD.family_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.list_type <> OLD.list_type
       OR NEW.archived <> OLD.archived
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
       OR NEW.created_at <> OLD.created_at
       OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'a shared editor may change only the title'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END;
  $fn$;

CREATE TRIGGER list_guard_update
  BEFORE UPDATE ON lists.list
  FOR EACH ROW EXECUTE FUNCTION lists.guard_list_update();
