-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- A read-only copy of the display name of every account, fed by identity events, so the
-- "note shared with you" notice can name the person who shared the note without reading
-- another module's data (ADR 0054 section 6). The owner of a row is the person it names and
-- only the event subscriber writes it, with that person in context. A notice for another
-- person reads the name of the sharer, so any signed-in user can read all rows. It holds no
-- email.
CREATE TABLE notifications.user_name (
  user_id        uuid    PRIMARY KEY,
  display_name   text    NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),
  source_version integer NOT NULL CHECK (source_version >= 1)
);
SELECT public.offgrid_declare_scope('notifications', 'user_name', 'user');

DROP POLICY user_name_scope ON notifications.user_name;

CREATE POLICY user_name_own_write ON notifications.user_name
  FOR ALL
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY user_name_read_signed_in ON notifications.user_name
  FOR SELECT
  USING (NULLIF(current_setting('app.user_id', true), '') IS NOT NULL);
