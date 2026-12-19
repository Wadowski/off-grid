// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";

export const readListShareRecipients = async (admin: Client, listId: string): Promise<string[]> => {
  const { rows } = await admin.query<{ shared_with_user_id: string }>(
    "SELECT shared_with_user_id FROM lists.list_access WHERE list_id = $1 ORDER BY shared_with_user_id",
    [listId],
  );
  return rows.map((row) => row.shared_with_user_id);
};
