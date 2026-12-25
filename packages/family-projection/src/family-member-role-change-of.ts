// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";
import { requireFamilyId } from "./require-family-id.js";
import type { FamilyMemberRoleChange, FamilyMemberRoleEvent } from "./types.js";

export const familyMemberRoleChangeOf = (event: FamilyMemberRoleEvent): FamilyMemberRoleChange => {
  const change = { familyId: requireFamilyId(event.familyId), userId: event.payload.userId };
  switch (event.type) {
    case familyMemberAddedV1.name:
      return {
        ...change,
        isAdmin: event.payload.role === "admin",
        sourceVersion: event.sourceVersion,
      };
    case familyMemberUpdatedV1.name:
      return { ...change, isAdmin: event.payload.role === "admin", sourceVersion: null };
    case familyMemberRemovedV1.name:
      return { ...change, isAdmin: false, sourceVersion: event.sourceVersion };
  }
};
