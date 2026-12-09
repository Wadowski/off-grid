// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableEntityRow } from "../../types.js";

export const findLinkableEntityRows = (
  tx: ModuleTransaction,
  entityType: LinkableEntityType,
  entityIds: readonly string[],
): Promise<LinkableEntityRow[]> =>
  tx.relationsLinkableEntity.findMany({
    where: { entityType, entityId: { in: [...entityIds] } },
    select: {
      entityId: true,
      familyId: true,
      userId: true,
      title: true,
      containerId: true,
      deletedAt: true,
      linksGovernedByEnd: true,
    },
  });
