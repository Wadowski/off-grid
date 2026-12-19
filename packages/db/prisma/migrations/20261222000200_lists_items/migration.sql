-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Items on lists (OG-269, ADR 0066 sections 1, 2, 3, 6 and 7).
-- The status lookup is a server-wide registry: every type has exactly one done value.
CREATE TABLE lists.item_status (
  list_type  text    NOT NULL CHECK (list_type IN ('general', 'shopping')),
  status     text    NOT NULL CHECK (status IN ('open', 'done', 'to_buy', 'bought')),
  is_done    boolean NOT NULL,
  sort_order integer NOT NULL,
  PRIMARY KEY (list_type, status)
);
SELECT public.offgrid_declare_scope('lists', 'item_status', 'shared');
CREATE UNIQUE INDEX item_status_one_done_idx ON lists.item_status (list_type) WHERE is_done;

INSERT INTO lists.item_status (list_type, status, is_done, sort_order) VALUES
  ('general', 'open', false, 1),
  ('general', 'done', true, 2),
  ('shopping', 'to_buy', false, 1),
  ('shopping', 'bought', true, 2);

-- A composite key lets an item reference its list together with the list type.
ALTER TABLE lists.list ADD CONSTRAINT list_id_list_type_key UNIQUE (list_id, list_type);

CREATE TABLE lists.item (
  item_id             uuid        PRIMARY KEY,
  list_id             uuid        NOT NULL,
  list_type           text        NOT NULL,
  family_id           uuid,
  user_id             uuid,
  text                text        NOT NULL CHECK (char_length(text) BETWEEN 1 AND 500),
  normalized_text     text        NOT NULL,
  status              text        NOT NULL,
  assignee_user_id    uuid,
  position            integer     NOT NULL DEFAULT 0,
  version             integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_by_user_id  uuid        NOT NULL,
  updated_by_user_id  uuid        NOT NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  deleted_at          timestamptz,
  CHECK ((family_id IS NULL) <> (user_id IS NULL)),
  FOREIGN KEY (list_id, list_type) REFERENCES lists.list (list_id, list_type) ON DELETE CASCADE,
  FOREIGN KEY (list_type, status) REFERENCES lists.item_status (list_type, status)
);
SELECT public.offgrid_declare_scope('lists', 'item', 'family-or-user');

CREATE INDEX item_list_position_idx ON lists.item (list_id, position) WHERE deleted_at IS NULL;
CREATE INDEX item_deleted_at_idx ON lists.item (deleted_at) WHERE deleted_at IS NOT NULL;

CREATE POLICY item_family_member_access ON lists.item
  FOR ALL
  USING (family_id IS NOT NULL AND lists.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND lists.is_family_member(family_id));

-- Assignee checks read the membership of the active family only (set by the use case
-- after the list itself was found visible, so the caller is a member of that family).
CREATE POLICY family_membership_active_family_rows ON lists.family_membership
  FOR SELECT
  USING (family_id = NULLIF(current_setting('app.family_id', true), '')::uuid);
