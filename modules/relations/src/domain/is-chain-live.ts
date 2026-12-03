// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableFileChainRow } from "../types.js";

export const isChainLive = (
  rows: ReadonlyMap<string, LinkableFileChainRow>,
  fileId: string,
  maxAncestors: number,
): boolean => {
  const walked = new Set<string>();
  let currentId: string | null = fileId;
  while (currentId !== null) {
    const row = rows.get(currentId);
    if (walked.has(currentId) || walked.size > maxAncestors || row === undefined) {
      return false;
    }
    if (row.deletedAt !== null) {
      return false;
    }
    walked.add(currentId);
    currentId = row.parentId;
  }
  return true;
};
