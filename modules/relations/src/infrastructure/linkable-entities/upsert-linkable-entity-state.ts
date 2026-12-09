// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableEntityState } from "../../types.js";

export const upsertLinkableEntityState = async (
  tx: ModuleTransaction,
  change: LinkableEntityState,
): Promise<void> => {
  const fields = {
    title: change.title,
    containerId: change.containerId,
    deletedAt: change.deletedAt,
    linksGovernedByEnd: change.linksGovernedByEnd,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableEntity.upsert({
    where: {
      entityType_entityId: {
        entityType: change.endpoint.entityType,
        entityId: change.endpoint.entityId,
      },
    },
    create: {
      entityType: change.endpoint.entityType,
      entityId: change.endpoint.entityId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
