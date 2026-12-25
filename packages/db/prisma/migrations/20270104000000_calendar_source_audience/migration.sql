-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE calendar.source_audience (
  source_type    text        NOT NULL CHECK (char_length(source_type) BETWEEN 1 AND 50),
  source_id      uuid        NOT NULL,
  family_id      uuid        NOT NULL,
  user_ids       uuid[]      NOT NULL,
  source_version integer     NOT NULL CHECK (source_version >= 1),
  is_removed     boolean     NOT NULL DEFAULT false,
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_type, source_id)
);

CREATE INDEX source_audience_family_idx ON calendar.source_audience (family_id);

SELECT public.offgrid_declare_scope('calendar', 'source_audience', 'family');

CREATE TABLE calendar.source_departure (
  family_id      uuid        NOT NULL,
  user_id        uuid        NOT NULL,
  source_version integer     NOT NULL CHECK (source_version >= 1),
  is_departed    boolean     NOT NULL,
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (family_id, user_id)
);

SELECT public.offgrid_declare_scope('calendar', 'source_departure', 'family');
