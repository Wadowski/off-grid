// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { mergeExitingItems } from "./merge-exiting-items.js";
import type { ExitingItem, IdentifiedItem } from "./types.js";

export const useExitingItems = <Item extends IdentifiedItem>(items: readonly Item[]) => {
  const [tracked, setTracked] = useState(() => ({
    items,
    rows: mergeExitingItems<Item>([], items),
  }));
  const isTrackingItems = tracked.items === items;
  const rows = isTrackingItems ? tracked.rows : mergeExitingItems(tracked.rows, items);

  if (!isTrackingItems) {
    setTracked({ items, rows });
  }

  const removeExited = useCallback((id: Item["id"]) => {
    setTracked((previous) => ({
      ...previous,
      rows: previous.rows.filter((row) => !(row.exiting && row.id === id)),
    }));
  }, []);

  return { rows, removeExited };
};
