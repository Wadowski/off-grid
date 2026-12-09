// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableEntityDeletion } from "../../types.js";

export const markLinkableEntityDeleted = async (
  tx: ModuleTransaction,
  deletion: LinkableEntityDeletion,
): Promise<void> => {
  await tx.relationsLinkableEntity.updateMany({
    where: { entityType: deletion.endpoint.entityType, entityId: deletion.endpoint.entityId },
    data: { deletedAt: deletion.deletedAt, sourceVersion: deletion.sourceVersion },
  });
};
