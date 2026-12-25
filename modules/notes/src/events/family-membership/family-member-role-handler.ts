// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFamilyMemberRoleHandler } from "@offgrid/family-projection";
import type { FamilyMemberRoleHandler } from "@offgrid/family-projection";
import { notesFamilyMemberRoleStore } from "./notes-family-member-role-store.js";

export const familyMemberRoleHandler: FamilyMemberRoleHandler = createFamilyMemberRoleHandler(
  notesFamilyMemberRoleStore,
);
