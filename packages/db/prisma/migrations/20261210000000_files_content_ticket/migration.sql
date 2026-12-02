-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE files.content_ticket (
  content_ticket_id uuid        PRIMARY KEY,
  ticket_hash       text        NOT NULL UNIQUE CHECK (ticket_hash ~ '^[0-9a-f]{64}$'),
  user_id           uuid        NOT NULL,
  file_id           uuid        NOT NULL REFERENCES files.file (file_id) ON DELETE CASCADE,
  version_id        uuid,
  disposition       text        NOT NULL CHECK (disposition IN ('attachment', 'inline')),
  single_use        boolean     NOT NULL,
  used_at           timestamptz,
  expires_at        timestamptz NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT single_use OR disposition = 'attachment'),
  FOREIGN KEY (version_id, file_id) REFERENCES files.file_version (version_id, file_id) ON DELETE CASCADE
);

SELECT public.offgrid_declare_scope('files', 'content_ticket', 'user');

REVOKE UPDATE ON files.content_ticket FROM offgrid_app;
GRANT UPDATE (used_at) ON files.content_ticket TO offgrid_app;

CREATE INDEX content_ticket_expires_at_idx ON files.content_ticket (expires_at);

CREATE POLICY content_ticket_redeem_read ON files.content_ticket
  FOR SELECT
  USING (ticket_hash = NULLIF(current_setting('app.files_content_ticket_hash', true), ''));

CREATE POLICY content_ticket_redeem_update ON files.content_ticket
  FOR UPDATE
  USING (ticket_hash = NULLIF(current_setting('app.files_content_ticket_hash', true), ''))
  WITH CHECK (ticket_hash = NULLIF(current_setting('app.files_content_ticket_hash', true), ''));

CREATE POLICY content_ticket_prune_read ON files.content_ticket
  FOR SELECT
  USING (current_setting('app.files_content_ticket_prune', true) = 'on' AND expires_at < now());

CREATE POLICY content_ticket_prune_delete ON files.content_ticket
  FOR DELETE
  USING (current_setting('app.files_content_ticket_prune', true) = 'on' AND expires_at < now());
