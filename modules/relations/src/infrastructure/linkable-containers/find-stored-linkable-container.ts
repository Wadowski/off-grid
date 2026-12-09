// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import type { StoredLinkableContainer } from "../../types.js";

export const findStoredLinkableContainer = (
  tx: ModuleTransaction,
  entityType: LinkableEntityType,
  containerId: string,
): Promise<StoredLinkableContainer | null> =>
  tx.relationsLinkableContainer.findUnique({
    where: { entityType_containerId: { entityType, containerId } },
    select: { sourceVersion: true },
  });
