// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { nextAncestorIds } from "../../domain/next-ancestor-ids.js";
import { MAX_ANCESTOR_DEPTH } from "../../constants.js";
import type { LinkableFileRow } from "../../types.js";
import { findLinkableFileRowsByIds } from "./find-linkable-file-rows-by-ids.js";

export const loadLinkableFileChains = async (
  tx: ModuleTransaction,
  fileIds: readonly string[],
): Promise<Map<string, LinkableFileRow>> => {
  const loaded = new Map<string, LinkableFileRow>();
  let pendingIds = [...new Set(fileIds)];
  for (let level = 0; level <= MAX_ANCESTOR_DEPTH && pendingIds.length > 0; level += 1) {
    const levelRows = await findLinkableFileRowsByIds(tx, pendingIds);
    for (const row of levelRows) {
      loaded.set(row.fileId, row);
    }
    pendingIds = nextAncestorIds(levelRows, loaded);
  }
  return loaded;
};
