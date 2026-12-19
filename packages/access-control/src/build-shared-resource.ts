// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessGroup, ShareGrant, Resource } from "./types.js";
import { buildUserGroup } from "./build-user-group.js";
import { isGrantable } from "./is-grantable.js";

export const buildSharedResource = (
  owner: AccessGroup,
  shares: readonly ShareGrant[],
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
