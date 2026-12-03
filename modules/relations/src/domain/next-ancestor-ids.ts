// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableFileRow } from "../types.js";

export const nextAncestorIds = (
  levelRows: readonly LinkableFileRow[],
  loaded: ReadonlyMap<string, LinkableFileRow>,
): string[] => {
  const ids = levelRows.flatMap((row) =>
    row.parentId === null || loaded.has(row.parentId) ? [] : [row.parentId],
  );
  return [...new Set(ids)];
};
