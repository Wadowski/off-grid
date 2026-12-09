// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableGrantRemoval } from "../../types.js";

export const markLinkableGrantRemoved = async (
  tx: ModuleTransaction,
  removal: LinkableGrantRemoval,
): Promise<void> => {
  await tx.relationsLinkableEntityGrant.updateMany({
    where: {
      entityType: removal.endpoint.entityType,
      entityId: removal.endpoint.entityId,
      granteeUserId: removal.granteeUserId,
    },
    data: { isRemoved: true, sourceVersion: removal.sourceVersion },
  });
};
