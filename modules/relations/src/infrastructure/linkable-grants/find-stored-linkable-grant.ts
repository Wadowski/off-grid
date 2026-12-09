// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkEndpoint, StoredLinkableGrant } from "../../types.js";

export const findStoredLinkableGrant = (
  tx: ModuleTransaction,
  endpoint: LinkEndpoint,
  granteeUserId: string,
): Promise<StoredLinkableGrant | null> =>
  tx.relationsLinkableEntityGrant.findUnique({
    where: {
      entityType_entityId_granteeUserId: {
        entityType: endpoint.entityType,
        entityId: endpoint.entityId,
        granteeUserId,
      },
    },
    select: { sourceVersion: true, isRemoved: true },
  });
