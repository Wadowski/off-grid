// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export { buildSharedResource } from "./build-shared-resource.js";
export { can } from "./can.js";
export { canManageShare } from "./can-manage-share.js";
export { canManageFamilyMembers } from "./can-manage-family-members.js";
export { GRANTABLE_ACCESS } from "./constants.js";
export { highestAccess } from "./highest-access.js";
export { isGrantable } from "./is-grantable.js";
export { visibleTo } from "./visible-to.js";
export { readOutcome } from "./read-outcome.js";
export type {
  AccessGrant,
  AccessGroup,
  AccessType,
  Action,
  ShareManagementCase,
  ShareOwner,
  FamilyRole,
  GrantableAccess,
  ShareGrant,
  Resource,
  ReadOutcome,
  ReadOutcomeInput,
  Subject,
  VisibilityFilter,
} from "./types.js";
