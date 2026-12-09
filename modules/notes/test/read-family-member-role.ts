// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";
import type { FamilyMemberRoleRow } from "./types.js";

export const readFamilyMemberRole = async (
  admin: Client,
  familyId: string,
  userId: string,
): Promise<FamilyMemberRoleRow | undefined> => {
  const { rows } = await admin.query<FamilyMemberRoleRow>(
    "SELECT source_version, is_admin FROM notes.family_member_role WHERE family_id = $1 AND user_id = $2",
    [familyId, userId],
  );
  return rows[0];
};
