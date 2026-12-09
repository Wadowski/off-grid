// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableGrantState } from "../../types.js";

export const upsertLinkableGrant = async (
  tx: ModuleTransaction,
  change: LinkableGrantState,
): Promise<void> => {
  const fields = {
    accessType: change.accessType,
    isRemoved: false,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableEntityGrant.upsert({
    where: {
      entityType_entityId_granteeUserId: {
        entityType: change.endpoint.entityType,
        entityId: change.endpoint.entityId,
        granteeUserId: change.granteeUserId,
      },
    },
    create: {
      entityType: change.endpoint.entityType,
      entityId: change.endpoint.entityId,
      granteeUserId: change.granteeUserId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
