// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableContainerDeletion } from "../../types.js";

export const markLinkableContainerDeleted = async (
  tx: ModuleTransaction,
  deletion: LinkableContainerDeletion,
): Promise<void> => {
  await tx.relationsLinkableContainer.updateMany({
    where: { entityType: deletion.entityType, containerId: deletion.containerId },
    data: { deletedAt: deletion.deletedAt, sourceVersion: deletion.sourceVersion },
  });
};
