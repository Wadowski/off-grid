// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SEARCH_DRIVE_BATCH_SIZE, SEARCH_FETCH_LIMIT } from "../constants.js";
import { searchFiles } from "../../files/files-api.js";
import type { FileSearchItem, SearchSourceHits } from "../types.js";
import { chunkDriveIds } from "./chunk-drive-ids.js";

export const searchFilesInBatches = async (
  query: string,
  driveIds: readonly string[],
  signal: AbortSignal,
): Promise<SearchSourceHits<FileSearchItem>> => {
  const pages = await Promise.all(
    chunkDriveIds(driveIds, SEARCH_DRIVE_BATCH_SIZE).map((batch) =>
      searchFiles(
        { q: query, driveId: batch, limit: SEARCH_FETCH_LIMIT, includeFolders: true },
        signal,
      ),
    ),
  );
  const merged = pages.flatMap((page) => page.items);
  return {
    items: merged.slice(0, SEARCH_FETCH_LIMIT),
    hasMore: merged.length > SEARCH_FETCH_LIMIT || pages.some((page) => page.nextCursor !== null),
  };
};
