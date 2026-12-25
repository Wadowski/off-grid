// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FAMILY_MEMBER_ROLE_EVENTS } from "./constants.js";

export const familyMemberRoleSubscriptionOf = (moduleName: string) => ({
  name: `${moduleName}-family-member-role`,
  events: FAMILY_MEMBER_ROLE_EVENTS,
  runAs: moduleName,
  onFailure: "halt" as const,
});
