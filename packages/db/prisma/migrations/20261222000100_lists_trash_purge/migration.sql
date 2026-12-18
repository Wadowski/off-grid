-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE POLICY list_trash_purge_read ON lists.list
  FOR SELECT
  USING (current_setting('app.lists_trash_purge', true) = 'on' AND deleted_at IS NOT NULL);

CREATE POLICY list_trash_purge_delete ON lists.list
  FOR DELETE
  USING (current_setting('app.lists_trash_purge', true) = 'on' AND deleted_at IS NOT NULL);
