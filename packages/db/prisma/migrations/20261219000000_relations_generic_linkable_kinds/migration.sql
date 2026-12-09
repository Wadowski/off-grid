-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE relations.linkable_entity
  DROP CONSTRAINT linkable_entity_entity_type_check,
  DROP CONSTRAINT linkable_entity_title_check,
  ADD CONSTRAINT linkable_entity_entity_type_check CHECK (entity_type ~ '^[a-z][a-z0-9-]{0,62}$'),
  ADD CONSTRAINT linkable_entity_title_check CHECK (char_length(title) <= 200),
  ADD COLUMN deleted_at timestamptz,
  ADD COLUMN container_id uuid,
  ADD COLUMN links_governed_by_end boolean NOT NULL DEFAULT false;

CREATE TABLE relations.linkable_container (
  entity_type    text        NOT NULL CHECK (entity_type ~ '^[a-z][a-z0-9-]{0,62}$'),
  container_id   uuid        NOT NULL,
  family_id      uuid,
  user_id        uuid,
  parent_id      uuid,
  deleted_at     timestamptz,
  source_version integer     NOT NULL CHECK (source_version >= 1),
  PRIMARY KEY (entity_type, container_id),
  CHECK (parent_id IS NULL OR parent_id <> container_id)
);
SELECT public.offgrid_declare_scope('relations', 'linkable_container', 'family-or-user');
CREATE INDEX linkable_container_parent_idx ON relations.linkable_container (entity_type, parent_id);

CREATE TABLE relations.linkable_entity_grant (
  entity_type      text        NOT NULL CHECK (entity_type ~ '^[a-z][a-z0-9-]{0,62}$'),
  entity_id        uuid        NOT NULL,
  grantee_user_id  uuid        NOT NULL,
  family_id        uuid,
  user_id          uuid,
  access_type      text        NOT NULL CHECK (access_type IN ('view', 'edit')),
  is_removed       boolean     NOT NULL DEFAULT false,
  source_version   integer     NOT NULL CHECK (source_version >= 1),
  PRIMARY KEY (entity_type, entity_id, grantee_user_id)
);
SELECT public.offgrid_declare_scope('relations', 'linkable_entity_grant', 'family-or-user');
CREATE INDEX linkable_entity_grant_grantee_idx ON relations.linkable_entity_grant (grantee_user_id);

CREATE POLICY linkable_entity_grant_grantee_own_rows ON relations.linkable_entity_grant
  FOR SELECT
  USING (grantee_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY linkable_entity_grantee_read ON relations.linkable_entity
  FOR SELECT
  USING (EXISTS (
    SELECT 1
      FROM relations.linkable_entity_grant g
     WHERE g.entity_type = linkable_entity.entity_type
       AND g.entity_id = linkable_entity.entity_id
       AND g.grantee_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
       AND NOT g.is_removed
  ));

CREATE POLICY linkable_container_grantee_read ON relations.linkable_container
  FOR SELECT
  USING (EXISTS (
    SELECT 1
      FROM relations.linkable_entity_grant g
     WHERE g.entity_type = linkable_container.entity_type
       AND g.grantee_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
       AND NOT g.is_removed
       AND g.family_id IS NOT DISTINCT FROM linkable_container.family_id
       AND g.user_id IS NOT DISTINCT FROM linkable_container.user_id
  ));

INSERT INTO relations.linkable_entity (
  entity_type, entity_id, family_id, user_id, title, source_version, is_removed,
  deleted_at, container_id, links_governed_by_end
)
SELECT 'note', n.note_id, n.family_id, n.user_id, n.title, n.source_version, false,
       n.deleted_at, n.folder_id, true
  FROM relations.linkable_note n;

INSERT INTO relations.linkable_container (
  entity_type, container_id, family_id, user_id, parent_id, deleted_at, source_version
)
SELECT 'note', f.folder_id, f.family_id, f.user_id, f.parent_id, f.deleted_at, f.source_version
  FROM relations.linkable_note_folder f;

INSERT INTO relations.linkable_entity_grant (
  entity_type, entity_id, grantee_user_id, family_id, user_id, access_type, is_removed, source_version
)
SELECT 'note', s.note_id, s.shared_with_user_id, s.family_id, s.user_id, s.access_type, s.is_removed, s.source_version
  FROM relations.linkable_note_share s;
