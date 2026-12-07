// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilyMembershipStore } from "@offgrid/family-projection";
import { findNotesMembership } from "./find-notes-membership.js";
import { writeNotesMembership } from "./write-notes-membership.js";

export const notesMembershipStore: FamilyMembershipStore = {
  findStored: findNotesMembership,
  write: writeNotesMembership,
};
