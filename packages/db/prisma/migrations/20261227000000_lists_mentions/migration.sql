-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Mentions in list titles and item text (OG-283, ADR 0066 section 4, modelled on ADR 0057 and notes).
ALTER TABLE lists.item
  ADD COLUMN owner_id uuid GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED;
ALTER TABLE lists.item ADD CONSTRAINT item_item_id_owner_key UNIQUE (item_id, owner_id);

CREATE TABLE lists.list_mention (
  list_id           uuid        NOT NULL,
  mentioned_user_id uuid        NOT NULL,
  family_id         uuid,
  user_id           uuid,
  owner_id          uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  created_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (list_id, mentioned_user_id),
  CHECK ((family_id IS NULL) <> (user_id IS NULL)),
  FOREIGN KEY (list_id, owner_id) REFERENCES lists.list (list_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('lists', 'list_mention', 'family-or-user');
CREATE INDEX list_mention_user_idx ON lists.list_mention (mentioned_user_id);

CREATE TABLE lists.item_mention (
  item_id           uuid        NOT NULL,
  mentioned_user_id uuid        NOT NULL,
  family_id         uuid,
  user_id           uuid,
  owner_id          uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  created_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_id, mentioned_user_id),
  CHECK ((family_id IS NULL) <> (user_id IS NULL)),
  FOREIGN KEY (item_id, owner_id) REFERENCES lists.item (item_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('lists', 'item_mention', 'family-or-user');
CREATE INDEX item_mention_user_idx ON lists.item_mention (mentioned_user_id);

CREATE POLICY list_mention_family_member_access ON lists.list_mention
  FOR ALL
  USING (family_id IS NOT NULL AND lists.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND lists.is_family_member(family_id));

CREATE POLICY list_mention_sharee_read ON lists.list_mention
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lists.list l
       WHERE l.list_id = list_mention.list_id
         AND l.deleted_at IS NULL
    )
  );

CREATE POLICY list_mention_sharee_insert ON lists.list_mention
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list_mention.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (
      SELECT 1 FROM lists.list l
       WHERE l.list_id = list_mention.list_id
         AND l.deleted_at IS NULL
         AND l.family_id IS NOT DISTINCT FROM list_mention.family_id
         AND l.user_id IS NOT DISTINCT FROM list_mention.user_id
    )
  );

CREATE POLICY list_mention_sharee_delete ON lists.list_mention
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list_mention.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

CREATE POLICY item_mention_family_member_access ON lists.item_mention
  FOR ALL
  USING (family_id IS NOT NULL AND lists.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND lists.is_family_member(family_id));

CREATE POLICY item_mention_sharee_read ON lists.item_mention
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lists.item i
       WHERE i.item_id = item_mention.item_id
         AND i.deleted_at IS NULL
    )
  );

CREATE POLICY family_membership_list_mention_audience_read ON lists.family_membership
  FOR SELECT
  USING (current_setting('app.lists_mentions', true) = 'on' AND is_member);

CREATE POLICY list_access_list_mention_audience_read ON lists.list_access
  FOR SELECT
  USING (current_setting('app.lists_mentions', true) = 'on');
