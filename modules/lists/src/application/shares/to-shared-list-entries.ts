// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listShareAccessSchema, listTypeSchema } from "@offgrid/contracts";
import type { MentionCandidate } from "@offgrid/mentions";
import type { DirectoryEntry, ListRow, ListShareFullRow, SharedListEntry } from "../../types.js";
import { displayNameOf } from "./display-name-of.js";

export const toSharedListEntries = (
  shares: readonly ListShareFullRow[],
  lists: readonly ListRow[],
  sharers: readonly DirectoryEntry[],
  mentionsByListId: ReadonlyMap<string, readonly MentionCandidate[]>,
): SharedListEntry[] =>
  lists.flatMap((list) => {
    const share = shares.find((candidate) => candidate.listId === list.listId);
    if (share === undefined) {
      return [];
    }
    return [
      {
        sharedByUserId: share.sharedByUserId,
        sharedByDisplayName: displayNameOf(sharers, share.sharedByUserId),
        listId: list.listId,
        title: list.title,
        mentions: mentionsByListId.get(list.listId) ?? [],
        listType: listTypeSchema.parse(list.listType),
        archived: list.archived,
        accessType: listShareAccessSchema.parse(share.accessType),
        version: list.version,
        updatedAt: list.updatedAt,
      },
    ];
  });
