-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- A to-do is a flag on any note with an optional end date (ADR 0063). The date is a
-- calendar day with no time zone. A date is allowed only on a flagged note.
ALTER TABLE notes.note
  ADD COLUMN todo boolean NOT NULL DEFAULT false,
  ADD COLUMN todo_due_on date,
  ADD CONSTRAINT note_todo_due_requires_todo_check CHECK (todo_due_on IS NULL OR todo);

CREATE INDEX note_todo_idx ON notes.note (todo_due_on ASC NULLS LAST, updated_at DESC)
  WHERE todo AND deleted_at IS NULL;

-- A shared editor may not change the to-do flag or its date (ADR 0063 section 1, ADR 0054
-- section 2). This replaces the trigger function of the sharing migration with the same
-- rules and the two new columns added to the frozen list.
CREATE OR REPLACE FUNCTION notes.guard_note_update() RETURNS trigger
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
       OR NEW.todo <> OLD.todo
       OR NEW.todo_due_on IS DISTINCT FROM OLD.todo_due_on
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
       OR NEW.created_at <> OLD.created_at
       OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'a shared editor may change only the title, the content and the color'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END;
  $fn$;
