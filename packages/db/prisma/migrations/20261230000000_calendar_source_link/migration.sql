-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Links a calendar event to the module item it was made from (OG-345). One row per
-- (source, sub key, user). The row keeps the wanted state of the event (calendar, title,
-- start and end) so the nightly reconcile job can recreate an event the user deleted.
-- event_id has no foreign key on purpose: the link must outlive a deleted event.
CREATE TABLE calendar.source_link (
  source_type      text        NOT NULL CHECK (char_length(source_type) BETWEEN 1 AND 50),
  source_id        uuid        NOT NULL,
  sub_key          text        NOT NULL CHECK (char_length(sub_key) BETWEEN 1 AND 50),
  user_id          uuid        NOT NULL,
  event_id         uuid        NOT NULL,
  calendar_id      uuid        NOT NULL,
  title            text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  starts_at        timestamptz NOT NULL,
  ends_at          timestamptz NOT NULL,
  source_version   integer     NOT NULL CHECK (source_version >= 1),
  time_overridden  boolean     NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_type, source_id, sub_key, user_id),
  CHECK (ends_at > starts_at)
);

CREATE INDEX source_link_event_idx ON calendar.source_link (event_id);

-- The 'user' scope enables row level security and creates the policy on user_id.
SELECT public.offgrid_declare_scope('calendar', 'source_link', 'user');
