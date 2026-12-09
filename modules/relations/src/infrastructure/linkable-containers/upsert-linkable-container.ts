// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableContainerState } from "../../types.js";

export const upsertLinkableContainer = async (
  tx: ModuleTransaction,
  change: LinkableContainerState,
): Promise<void> => {
  const fields = {
    parentId: change.parentId,
    deletedAt: change.deletedAt,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableContainer.upsert({
    where: {
      entityType_containerId: { entityType: change.entityType, containerId: change.containerId },
    },
    create: {
      entityType: change.entityType,
      containerId: change.containerId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
