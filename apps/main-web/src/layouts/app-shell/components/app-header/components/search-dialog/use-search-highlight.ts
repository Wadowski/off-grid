// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import type { SearchResultItem } from "../../../../../../global-search/types.js";

export const useSearchHighlight = (rows: readonly SearchResultItem[]) => {
  const [requestedIndex, setRequestedIndex] = useState(0);
  const rowsSignature = rows.map((row) => row.key).join("|");

  useEffect(() => {
    setRequestedIndex(0);
  }, [rowsSignature]);

  const highlightedIndex = rows.length === 0 ? -1 : Math.min(requestedIndex, rows.length - 1);

  const moveHighlight = (step: number) => {
    if (rows.length === 0) {
      return;
    }
    setRequestedIndex((current) => (current + step + rows.length) % rows.length);
  };

  return {
    highlightedItem: highlightedIndex === -1 ? null : (rows[highlightedIndex] ?? null),
    moveHighlight,
  };
};
