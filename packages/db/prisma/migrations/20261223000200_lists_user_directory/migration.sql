-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- A read-only copy of the display name of every account, fed by identity events, for the
-- list share picker (ADR 0068 section 2). The owner of a row is the person it names and
-- only the event subscriber writes it, with that person in context. Every signed-in user
-- can read all rows. It holds no email.
CREATE TABLE lists.user_directory (
  user_id        uuid    PRIMARY KEY,
  display_name   text    NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),
  active         boolean NOT NULL DEFAULT true,
  source_version integer NOT NULL CHECK (source_version >= 1)
);
SELECT public.offgrid_declare_scope('lists', 'user_directory', 'user');

DROP POLICY user_directory_scope ON lists.user_directory;

CREATE POLICY user_directory_own_write ON lists.user_directory
  FOR ALL
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY user_directory_read_signed_in ON lists.user_directory
  FOR SELECT
  USING (NULLIF(current_setting('app.user_id', true), '') IS NOT NULL);
