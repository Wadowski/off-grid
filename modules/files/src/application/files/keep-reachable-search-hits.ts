// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { FileRecord, FileSearchHit } from "../../types.js";
import { readSearchHit } from "./read-search-hit.js";

export const keepReachableSearchHits = async (
  tx: ModuleTransaction,
  files: readonly FileRecord[],
): Promise<FileSearchHit[]> => {
  const hits: FileSearchHit[] = [];
  for (const file of files) {
    const hit = await readSearchHit(tx, file);
    if (hit !== null) {
      hits.push(hit);
    }
  }
  return hits;
};
