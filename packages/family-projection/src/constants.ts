// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";

export const FAMILY_MEMBERSHIP_EVENTS = [familyMemberAddedV1, familyMemberRemovedV1] as const;

export const FAMILY_MEMBER_ROLE_EVENTS = [
  familyMemberAddedV1,
  familyMemberUpdatedV1,
  familyMemberRemovedV1,
] as const;
