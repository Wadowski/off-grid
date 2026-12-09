// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { FileSearchPage, FileSearchQuery } from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { collectSearchMatches } from "./collect-search-matches.js";
import { toSearchCursor } from "./to-search-cursor.js";

const NO_PAGE: FileSearchPage = { hits: [], nextCursor: null };

export const searchFiles = (
  db: ModuleDatabase,
  userId: string,
  query: FileSearchQuery,
): Promise<FileSearchPage> => {
  if (query.driveIds.length === 0) {
    return Promise.resolve(NO_PAGE);
  }
  return readAsUser(db, userId, async (tx) => {
    const matches = await collectSearchMatches(tx, query, query.limit + 1, query.cursor, []);
    const hits = matches.slice(0, query.limit);
    const last = hits.at(-1);
    return {
      hits,
      nextCursor:
        matches.length > query.limit && last !== undefined ? toSearchCursor(last.record) : null,
    };
  });
};
