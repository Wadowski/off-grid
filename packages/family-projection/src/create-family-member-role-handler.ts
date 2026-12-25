// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { applyFamilyMemberRoleChange } from "./apply-family-member-role-change.js";
import { familyMemberRoleChangeOf } from "./family-member-role-change-of.js";
import type { FamilyMemberRoleHandler, FamilyMemberRoleStore } from "./types.js";

export const createFamilyMemberRoleHandler =
  (store: FamilyMemberRoleStore): FamilyMemberRoleHandler =>
  async (db, event) => {
    await db.$transaction((tx) =>
      applyFamilyMemberRoleChange(tx, familyMemberRoleChangeOf(event), store),
    );
  };
