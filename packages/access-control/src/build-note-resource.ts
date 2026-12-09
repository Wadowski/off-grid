// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessGroup, NoteShareGrant, Resource } from "./types.js";
import { buildUserGroup } from "./build-user-group.js";
import { isGrantable } from "./is-grantable.js";

export const buildNoteResource = (
  owner: AccessGroup,
  shares: readonly NoteShareGrant[],
): Resource => {
  return {
    owner,
    grants: shares
      .filter((share) => isGrantable(share.access))
      .map((share) => ({
        group: buildUserGroup(share.sharedWithUserId),
        access: share.access,
      })),
  };
};
