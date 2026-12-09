// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import type { ActiveLinkableGrantRow } from "../../types.js";

export const findActiveLinkableGrants = (
  tx: ModuleTransaction,
  entityType: LinkableEntityType,
  entityIds: readonly string[],
  granteeUserId: string,
): Promise<ActiveLinkableGrantRow[]> =>
  tx.relationsLinkableEntityGrant.findMany({
    where: {
      entityType,
      entityId: { in: [...entityIds] },
      granteeUserId,
      isRemoved: false,
    },
    select: { entityId: true, accessType: true },
  }) as Promise<ActiveLinkableGrantRow[]>;
