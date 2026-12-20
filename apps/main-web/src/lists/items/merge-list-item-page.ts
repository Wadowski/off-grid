// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem, ListItemMerge } from "./types.js";

export const mergeListItemPage = (
  current: readonly ListItem[],
  incoming: readonly ListItem[],
  pendingItemIds: ReadonlySet<string>,
): ListItemMerge => {
  const currentById = new Map(current.map((item) => [item.id, item]));
  const incomingIds = new Set(incoming.map((item) => item.id));
  const removedByOthers = current.some(
    (item) => !incomingIds.has(item.id) && !pendingItemIds.has(item.id),
  );
  let changedByOthers = removedByOthers;
  const items = incoming
    .filter((item) => currentById.has(item.id) || !pendingItemIds.has(item.id))
    .map((item) => {
      const local = currentById.get(item.id);
      if (local === undefined) {
        changedByOthers = changedByOthers || current.length > 0;
        return item;
      }
      if (pendingItemIds.has(item.id)) {
        return local;
      }
      if (item.version > local.version) {
        changedByOthers = true;
      }
      return item;
    });
  return { items, changedByOthers };
};
