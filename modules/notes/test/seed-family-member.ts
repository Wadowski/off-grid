// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";

export const seedFamilyMember = async (
  admin: Client,
  familyId: string,
  userId: string,
  isMember: boolean,
): Promise<void> => {
  await admin.query(
    "INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, $3)",
    [familyId, userId, isMember],
  );
};
