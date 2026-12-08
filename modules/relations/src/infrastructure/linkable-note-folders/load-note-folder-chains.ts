// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { FOLDER_MAX_DEPTH } from "../../constants.js";
import { nextAncestorIds } from "../../domain/next-ancestor-ids.js";
import type { NoteFolderChainRow } from "../../types.js";
import { findNoteFolderRowsByIds } from "./find-note-folder-rows-by-ids.js";

export const loadNoteFolderChains = async (
  tx: ModuleTransaction,
  folderIds: readonly string[],
): Promise<Map<string, NoteFolderChainRow>> => {
  const loaded = new Map<string, NoteFolderChainRow>();
  let pendingIds = [...new Set(folderIds)];
  for (let level = 0; level < FOLDER_MAX_DEPTH && pendingIds.length > 0; level += 1) {
    const levelRows = await findNoteFolderRowsByIds(tx, pendingIds);
    for (const row of levelRows) {
      loaded.set(row.folderId, row);
    }
    pendingIds = nextAncestorIds(levelRows, loaded);
  }
  return loaded;
};
