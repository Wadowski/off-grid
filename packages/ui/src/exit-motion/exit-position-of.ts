// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ExitingItem, IdentifiedItem } from "./types.js";

export const exitPositionOf = <Item extends IdentifiedItem>(
  previous: readonly ExitingItem<Item>[],
  index: number,
  merged: readonly ExitingItem<Item>[],
): number => {
  for (let before = index - 1; before >= 0; before -= 1) {
    const anchorId = previous[before]?.id;
    const anchorPosition = merged.findIndex((item) => item.id === anchorId);
    if (anchorPosition !== -1) {
      return anchorPosition + 1;
    }
  }
  return 0;
};
