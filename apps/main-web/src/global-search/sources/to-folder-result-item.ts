// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchFolderHit, SearchResultItem } from "../types.js";

export const toFolderResultItem = (
  hit: FileSearchFolderHit,
  driveName: string,
): SearchResultItem => ({
  sourceId: "files",
  key: `folders:${hit.id}`,
  title: hit.name,
  subtitle: {
    kind: "inPath",
    path: hit.parentPath.length === 0 ? driveName : hit.parentPath.join(" / "),
  },
  iconKind: "folder",
  target: { kind: "folder", driveId: hit.driveId, folderId: hit.id },
});
