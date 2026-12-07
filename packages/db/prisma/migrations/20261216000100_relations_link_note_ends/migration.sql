-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE relations.cross_entity_link
  DROP CONSTRAINT cross_entity_link_source_type_check,
  DROP CONSTRAINT cross_entity_link_target_type_check,
  ADD CONSTRAINT cross_entity_link_source_type_check CHECK (source_type IN ('calendar-event', 'file', 'note')),
  ADD CONSTRAINT cross_entity_link_target_type_check CHECK (target_type IN ('calendar-event', 'file', 'note'));

-- A link with a note end is readable when the caller can read that note (owner, family
-- member or sharee, ADR 0055 section 3). The hiding rules of trash and both ends are applied
-- by the module, so this policy only widens which rows the caller can see.
CREATE POLICY cross_entity_link_note_end_read ON relations.cross_entity_link
  FOR SELECT
  USING (
    (source_type = 'note' AND EXISTS (
      SELECT 1 FROM relations.linkable_note n WHERE n.note_id = cross_entity_link.source_id
    ))
    OR (target_type = 'note' AND EXISTS (
      SELECT 1 FROM relations.linkable_note n WHERE n.note_id = cross_entity_link.target_id
    ))
  );

-- Deleting a link with a note end is allowed to the owner, a family member acting for the
-- family and an edit sharee (ADR 0055 section 3b). A view sharee cannot delete.
CREATE POLICY cross_entity_link_note_end_delete ON relations.cross_entity_link
  FOR DELETE
  USING (
    (source_type = 'note' AND EXISTS (
      SELECT 1 FROM relations.linkable_note n
       WHERE n.note_id = cross_entity_link.source_id
         AND (
           (n.family_id IS NOT NULL AND n.family_id = NULLIF(current_setting('app.family_id', true), '')::uuid)
           OR (n.user_id IS NOT NULL AND n.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
           OR EXISTS (
             SELECT 1 FROM relations.linkable_note_share s
              WHERE s.note_id = n.note_id
                AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
                AND s.access_type = 'edit'
                AND NOT s.is_removed
           )
         )
    ))
    OR (target_type = 'note' AND EXISTS (
      SELECT 1 FROM relations.linkable_note n
       WHERE n.note_id = cross_entity_link.target_id
         AND (
           (n.family_id IS NOT NULL AND n.family_id = NULLIF(current_setting('app.family_id', true), '')::uuid)
           OR (n.user_id IS NOT NULL AND n.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
           OR EXISTS (
             SELECT 1 FROM relations.linkable_note_share s
              WHERE s.note_id = n.note_id
                AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
                AND s.access_type = 'edit'
                AND NOT s.is_removed
           )
         )
    ))
  );
