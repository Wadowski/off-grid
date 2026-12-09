-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE relations.cross_entity_link
  DROP CONSTRAINT cross_entity_link_source_type_check,
  DROP CONSTRAINT cross_entity_link_target_type_check,
  ADD CONSTRAINT cross_entity_link_source_type_check CHECK (source_type ~ '^[a-z][a-z0-9-]{0,62}$'),
  ADD CONSTRAINT cross_entity_link_target_type_check CHECK (target_type ~ '^[a-z][a-z0-9-]{0,62}$');

DROP POLICY cross_entity_link_note_end_read ON relations.cross_entity_link;
DROP POLICY cross_entity_link_note_end_delete ON relations.cross_entity_link;

CREATE POLICY cross_entity_link_governed_end_read ON relations.cross_entity_link
  FOR SELECT
  USING (EXISTS (
    SELECT 1
      FROM relations.linkable_entity e
     WHERE e.links_governed_by_end
       AND (
         (e.entity_type = cross_entity_link.source_type AND e.entity_id = cross_entity_link.source_id)
         OR (e.entity_type = cross_entity_link.target_type AND e.entity_id = cross_entity_link.target_id)
       )
  ));

CREATE POLICY cross_entity_link_governed_end_delete ON relations.cross_entity_link
  FOR DELETE
  USING (EXISTS (
    SELECT 1
      FROM relations.linkable_entity e
     WHERE e.links_governed_by_end
       AND (
         (e.entity_type = cross_entity_link.source_type AND e.entity_id = cross_entity_link.source_id)
         OR (e.entity_type = cross_entity_link.target_type AND e.entity_id = cross_entity_link.target_id)
       )
       AND (
         (e.family_id IS NOT NULL AND e.family_id = NULLIF(current_setting('app.family_id', true), '')::uuid)
         OR (e.user_id IS NOT NULL AND e.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
         OR EXISTS (
           SELECT 1
             FROM relations.linkable_entity_grant g
            WHERE g.entity_type = e.entity_type
              AND g.entity_id = e.entity_id
              AND g.grantee_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
              AND g.access_type = 'edit'
              AND NOT g.is_removed
         )
       )
  ));
