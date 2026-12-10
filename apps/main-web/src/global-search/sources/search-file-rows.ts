// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listDrives } from "../../files/files-api.js";
import type { FileSearchRow, SearchSourceHits } from "../types.js";
import { searchFilesInBatches } from "./search-files-in-batches.js";

export const searchFileRows = async (
  query: string,
  signal: AbortSignal,
): Promise<SearchSourceHits<FileSearchRow>> => {
  const drives = await listDrives(signal);
  if (drives.length === 0) {
    return { items: [], hasMore: false };
  }
  const driveNames = new Map(drives.map((drive) => [drive.id, drive.name] as const));
  const hits = await searchFilesInBatches(
    query,
    drives.map((drive) => drive.id),
    signal,
  );
  return {
    items: hits.items.map((hit) => ({
      hit,
      driveName: driveNames.get(hit.driveId) ?? "",
    })),
    hasMore: hits.hasMore,
  };
};
