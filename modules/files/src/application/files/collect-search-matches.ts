// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findSearchRows } from "../../infrastructure/files/find-search-rows.js";
import type { FileSearchCursor, FileSearchHit, FileSearchQuery } from "../../types.js";
import { keepReachableSearchHits } from "./keep-reachable-search-hits.js";
import { toSearchCursor } from "./to-search-cursor.js";

export const collectSearchMatches = async (
  tx: ModuleTransaction,
  query: FileSearchQuery,
  wanted: number,
  cursor: FileSearchCursor | null,
  found: readonly FileSearchHit[],
): Promise<FileSearchHit[]> => {
  const batch = await findSearchRows(tx, { ...query, cursor, take: wanted });
  const matches = [...found, ...(await keepReachableSearchHits(tx, batch))];
  const last = batch.at(-1);
  if (matches.length >= wanted || batch.length < wanted || last === undefined) {
    return matches.slice(0, wanted);
  }
  return collectSearchMatches(tx, query, wanted, toSearchCursor(last), matches);
};
