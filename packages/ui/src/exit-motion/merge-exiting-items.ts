// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { exitPositionOf } from "./exit-position-of.js";
import type { ExitingItem, IdentifiedItem } from "./types.js";

export const mergeExitingItems = <Item extends IdentifiedItem>(
  previous: readonly ExitingItem<Item>[],
  current: readonly Item[],
): readonly ExitingItem<Item>[] => {
  const currentIds = new Set(current.map((item) => item.id));
  const merged: ExitingItem<Item>[] = current.map((item) => ({ ...item, exiting: false }));
  previous.forEach((row, index) => {
    if (currentIds.has(row.id)) {
      return;
    }
    merged.splice(exitPositionOf(previous, index, merged), 0, { ...row, exiting: true });
  });
  return merged;
};
