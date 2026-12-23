-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE files.shared_cover (
  meal_id             uuid        NOT NULL,
  meal_version_number integer     NOT NULL CHECK (meal_version_number >= 1),
  source_version      integer     NOT NULL CHECK (source_version >= 1),
  user_id             uuid        NOT NULL,
  file_id             uuid        NOT NULL,
  version_id          uuid        NOT NULL,
  shared_at           timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (meal_id, meal_version_number),
  FOREIGN KEY (version_id, file_id) REFERENCES files.file_version (version_id, file_id) ON DELETE CASCADE
);

SELECT public.offgrid_declare_scope('files', 'shared_cover', 'user');

REVOKE UPDATE ON files.shared_cover FROM offgrid_app;

CREATE INDEX shared_cover_file_id_idx ON files.shared_cover (file_id, shared_at DESC);

CREATE POLICY shared_cover_lookup_read ON files.shared_cover
  FOR SELECT
  USING (file_id = NULLIF(current_setting('app.files_shared_cover_file_id', true), '')::uuid);

ALTER TABLE files.content_ticket
  ADD COLUMN generic_name boolean NOT NULL DEFAULT false;

INSERT INTO outbox.subscriber_cursor (subscriber, last_sequence)
SELECT 'files-shared-cover-from-meals', COALESCE(max(sequence), 0)
  FROM outbox.event
ON CONFLICT (subscriber) DO NOTHING;
