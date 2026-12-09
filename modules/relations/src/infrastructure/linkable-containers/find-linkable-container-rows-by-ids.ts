// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableContainerRow } from "../../types.js";

export const findLinkableContainerRowsByIds = (
  tx: ModuleTransaction,
  entityType: LinkableEntityType,
  containerIds: readonly string[],
): Promise<LinkableContainerRow[]> =>
  tx.relationsLinkableContainer.findMany({
    where: { entityType, containerId: { in: [...containerIds] } },
    select: { containerId: true, parentId: true, deletedAt: true },
  });
