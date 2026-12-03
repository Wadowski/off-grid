// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { mergeExitingItems } from "./merge-exiting-items.js";
import type { ExitingItem, IdentifiedItem } from "./types.js";

export const useExitingItems = <Item extends IdentifiedItem>(items: readonly Item[]) => {
  const [rows, setRows] = useState<readonly ExitingItem<Item>[]>(() =>
    mergeExitingItems<Item>([], items),
  );

  useEffect(() => {
    setRows((previous) => mergeExitingItems(previous, items));
  }, [items]);

  const removeExited = useCallback((id: Item["id"]) => {
    setRows((previous) => previous.filter((row) => !(row.exiting && row.id === id)));
  }, []);

  return { rows, removeExited };
};
