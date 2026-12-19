// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";
import type { EventOf } from "@offgrid/event-bus";
import type { FAMILY_MEMBER_ROLE_EVENTS } from "../../constants.js";
import type { FamilyMemberRoleChange } from "../../types.js";

export const familyMemberRoleChangeOf = (
  event: EventOf<(typeof FAMILY_MEMBER_ROLE_EVENTS)[number]>,
): FamilyMemberRoleChange => {
  if (event.familyId === null) {
    throw new Error("family member event without a family");
  }
  const change = { familyId: event.familyId, userId: event.payload.userId };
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
