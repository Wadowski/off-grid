// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilyMembershipStore } from "@offgrid/family-projection";
import { findListsMembership } from "./find-lists-membership.js";
import { writeListsMembership } from "./write-lists-membership.js";

export const listsMembershipStore: FamilyMembershipStore = {
  findStored: findListsMembership,
  write: writeListsMembership,
};
