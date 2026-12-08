// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";

export const seedUserDirectory = async (
  admin: Client,
  userId: string,
  displayName: string,
): Promise<void> => {
  await admin.query(
    "INSERT INTO notes.user_directory (user_id, display_name, active, source_version) VALUES ($1, $2, true, 1)",
    [userId, displayName],
  );
};
