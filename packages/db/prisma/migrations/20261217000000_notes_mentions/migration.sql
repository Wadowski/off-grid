-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE POLICY note_mention_owner_access ON notes.note_mention
  FOR ALL
  USING (user_id IS NOT NULL AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id IS NOT NULL AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE POLICY family_membership_mention_audience_read ON notes.family_membership
  FOR SELECT
  USING (current_setting('app.notes_mentions', true) = 'on' AND is_member);

CREATE POLICY note_share_mention_audience_read ON notes.note_share
  FOR SELECT
  USING (current_setting('app.notes_mentions', true) = 'on');

CREATE POLICY note_mention_sharee_read ON notes.note_mention
  FOR SELECT
  USING (
    current_setting('app.notes_mentions', true) = 'on'
    AND EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note_mention.note_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (SELECT 1 FROM notes.note n WHERE n.note_id = note_mention.note_id)
  );

CREATE POLICY note_mention_sharee_insert ON notes.note_mention
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note_mention.note_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (
      SELECT 1 FROM notes.note n
       WHERE n.note_id = note_mention.note_id
         AND n.family_id IS NOT DISTINCT FROM note_mention.family_id
         AND n.user_id IS NOT DISTINCT FROM note_mention.user_id
    )
  );

CREATE POLICY note_mention_sharee_delete ON notes.note_mention
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM notes.note_share s
       WHERE s.note_id = note_mention.note_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (SELECT 1 FROM notes.note n WHERE n.note_id = note_mention.note_id)
  );
