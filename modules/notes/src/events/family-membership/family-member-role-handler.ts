// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import type { FAMILY_MEMBER_ROLE_EVENTS } from "../../constants.js";
import { applyFamilyMemberRoleChange } from "./apply-family-member-role-change.js";
import { familyMemberRoleChangeOf } from "./family-member-role-change-of.js";

export const familyMemberRoleHandler = async (
  db: ModuleDatabase,
  event: EventOf<(typeof FAMILY_MEMBER_ROLE_EVENTS)[number]>,
): Promise<void> => {
  await db.$transaction((tx) => applyFamilyMemberRoleChange(tx, familyMemberRoleChangeOf(event)));
};
