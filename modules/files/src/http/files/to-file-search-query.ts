// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchQuery } from "../../types.js";
import { decodeFileSearchCursor } from "../../domain/files/decode-file-search-cursor.js";

export const toFileSearchQuery = (query: {
  readonly q: string;
  readonly driveId?: readonly string[] | undefined;
  readonly limit: number;
  readonly cursor?: string | undefined;
  readonly includeFolders: boolean;
}): FileSearchQuery => ({
  q: query.q,
  driveIds: query.driveId ?? [],
  cursor: query.cursor === undefined ? null : decodeFileSearchCursor(query.cursor),
  limit: query.limit,
  includeFolders: query.includeFolders,
});
