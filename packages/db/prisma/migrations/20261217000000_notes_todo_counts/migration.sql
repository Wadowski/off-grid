-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE notes.note
  ADD COLUMN open_todo_count integer NOT NULL DEFAULT 0,
  ADD COLUMN total_todo_count integer NOT NULL DEFAULT 0,
  ADD CONSTRAINT note_todo_count_check CHECK (
    open_todo_count >= 0 AND open_todo_count <= total_todo_count
  );

CREATE INDEX note_open_todo_idx ON notes.note (updated_at DESC)
  WHERE deleted_at IS NULL AND open_todo_count > 0;
