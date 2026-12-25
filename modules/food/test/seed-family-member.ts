// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilyMemberSeed, FoodTestDatabase } from "./types.js";

export const seedFamilyMember = async (
  db: FoodTestDatabase,
  { familyId, userId, displayName, isAdmin = false }: FamilyMemberSeed,
): Promise<void> => {
  await db.admin.query(
    `INSERT INTO food.family_membership (family_id, user_id, source_version, is_member)
     VALUES ($1, $2, 1, true)`,
    [familyId, userId],
  );
  await db.admin.query(
    `INSERT INTO food.family_member_role (family_id, user_id, is_admin, source_version)
     VALUES ($1, $2, $3, 1)`,
    [familyId, userId, isAdmin],
  );
  await db.admin.query(
    `INSERT INTO food.user_directory (user_id, display_name, source_version) VALUES ($1, $2, 1)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId, displayName],
  );
};
