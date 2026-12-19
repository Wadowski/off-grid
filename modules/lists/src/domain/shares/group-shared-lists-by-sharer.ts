// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedListEntry, SharedListsGroup } from "../../types.js";
import { compareSharedListEntries } from "./compare-shared-list-entries.js";
import { compareSharedListsGroups } from "./compare-shared-lists-groups.js";
import { toSharedListItem } from "./to-shared-list-item.js";

export const groupSharedListsBySharer = (
  entries: readonly SharedListEntry[],
): SharedListsGroup[] => {
  const groups = new Map<string, SharedListsGroup>();
  for (const entry of [...entries].sort(compareSharedListEntries)) {
    const group = groups.get(entry.sharedByUserId);
    groups.set(entry.sharedByUserId, {
      sharedByUserId: entry.sharedByUserId,
      sharedByDisplayName: entry.sharedByDisplayName,
      lists: [...(group?.lists ?? []), toSharedListItem(entry)],
    });
  }
  return [...groups.values()].sort(compareSharedListsGroups);
};
