-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE POLICY item_sharee_insert ON lists.item
  FOR INSERT
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND l.family_id IS NOT DISTINCT FROM item.family_id
         AND l.user_id IS NOT DISTINCT FROM item.user_id
    )
  );

CREATE POLICY item_sharee_edit ON lists.item
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  )
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND l.family_id IS NOT DISTINCT FROM item.family_id
         AND l.user_id IS NOT DISTINCT FROM item.user_id
    )
  );

CREATE POLICY item_mention_sharee_insert ON lists.item_mention
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
        FROM lists.item i
        JOIN lists.list_access s ON s.list_id = i.list_id
       WHERE i.item_id = item_mention.item_id
         AND i.deleted_at IS NULL
         AND i.family_id IS NOT DISTINCT FROM item_mention.family_id
         AND i.user_id IS NOT DISTINCT FROM item_mention.user_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

CREATE POLICY item_mention_sharee_delete ON lists.item_mention
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
        FROM lists.item i
        JOIN lists.list_access s ON s.list_id = i.list_id
       WHERE i.item_id = item_mention.item_id
         AND i.deleted_at IS NULL
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

CREATE FUNCTION lists.guard_item_update() RETURNS trigger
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
    IF NEW.item_id <> OLD.item_id
       OR NEW.list_id <> OLD.list_id
       OR NEW.list_type <> OLD.list_type
       OR NEW.family_id IS DISTINCT FROM OLD.family_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.position <> OLD.position
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
       OR NEW.created_by_user_id <> OLD.created_by_user_id
       OR NEW.created_at <> OLD.created_at
       OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'a shared editor may change only the text, status and assignee'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END;
  $fn$;

CREATE TRIGGER item_guard_update
  BEFORE UPDATE ON lists.item
  FOR EACH ROW EXECUTE FUNCTION lists.guard_item_update();
