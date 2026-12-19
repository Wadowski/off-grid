-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE POLICY item_sharee_read ON lists.item
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = item.list_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );
