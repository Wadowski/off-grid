// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { SharedListsGroup } from "../../types.js";

export const toSharedListsGroups = (groups: readonly SharedListsGroup[]) => ({
  groups: groups.map((group) => ({
    sharedByUserId: group.sharedByUserId,
    sharedByDisplayName: group.sharedByDisplayName,
    lists: group.lists.map((list) => ({
      id: list.id,
      title: list.title,
      mentions: list.mentions,
      listType: list.listType,
      archived: list.archived,
      accessType: list.accessType,
      version: list.version,
      updatedAt: list.updatedAt.toISOString(),
    })),
  })),
});
