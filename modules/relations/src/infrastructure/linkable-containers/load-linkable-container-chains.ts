// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { nextAncestorIds } from "../../domain/next-ancestor-ids.js";
import type { LinkableContainerRow } from "../../types.js";
import { findLinkableContainerRowsByIds } from "./find-linkable-container-rows-by-ids.js";

export const loadLinkableContainerChains = async (
  tx: ModuleTransaction,
  entityType: LinkableEntityType,
  containerIds: readonly string[],
  maxDepth: number,
): Promise<Map<string, LinkableContainerRow>> => {
  const loaded = new Map<string, LinkableContainerRow>();
  let pendingIds = [...new Set(containerIds)];
  for (let level = 0; level < maxDepth && pendingIds.length > 0; level += 1) {
    const levelRows = await findLinkableContainerRowsByIds(tx, entityType, pendingIds);
    for (const row of levelRows) {
      loaded.set(row.containerId, row);
    }
    pendingIds = nextAncestorIds(levelRows, loaded);
  }
  return loaded;
};
