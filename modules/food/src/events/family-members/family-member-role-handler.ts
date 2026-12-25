// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFamilyMemberRoleHandler } from "@offgrid/family-projection";
import type { FamilyMemberRoleHandler } from "@offgrid/family-projection";
import { findFamilyMemberRoleSourceVersion } from "./find-family-member-role-source-version.js";
import { updateFamilyMemberRoleFlag } from "./update-family-member-role-flag.js";
import { writeFamilyMemberRole } from "./write-family-member-role.js";

export const familyMemberRoleHandler: FamilyMemberRoleHandler = createFamilyMemberRoleHandler({
  findSourceVersion: findFamilyMemberRoleSourceVersion,
  write: writeFamilyMemberRole,
  updateFlag: updateFamilyMemberRoleFlag,
});
