// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";

export const seedFamilyAdmin = async (
  admin: Client,
  familyId: string,
  userId: string,
  isAdmin: boolean,
): Promise<void> => {
  await admin.query(
    "INSERT INTO notes.family_member_role (family_id, user_id, is_admin, source_version) VALUES ($1, $2, $3, 1)",
    [familyId, userId, isAdmin],
  );
};
