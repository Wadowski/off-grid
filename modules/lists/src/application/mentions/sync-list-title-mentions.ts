// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishListMentionAdded } from "../../events/mentions/publish-list-mention-added.js";
import { resolveMentionChanges } from "../../domain/mentions/resolve-mention-changes.js";
import { deleteListMentions } from "../../infrastructure/mentions/delete-list-mentions.js";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import { insertListMentions } from "../../infrastructure/mentions/insert-list-mentions.js";
import { readStoredListMentionUserIds } from "../../infrastructure/mentions/read-stored-list-mention-user-ids.js";
import { MAX_LIST_MENTIONS } from "../../constants.js";
import type { ListRow } from "../../types.js";
import { readListMentionAudience } from "./read-list-mention-audience.js";

export const syncListTitleMentions = async (
  tx: ModuleTransaction,
  actorUserId: string,
  list: ListRow,
  title: string,
): Promise<void> => {
  const [author] = await findActiveDisplayNames(tx, [actorUserId]);
  if (author === undefined) {
    return;
  }
  const audience = await readListMentionAudience(tx, list, actorUserId);
  const storedUserIds = await readStoredListMentionUserIds(tx, list.listId);
  const changes = resolveMentionChanges(title, audience, storedUserIds, MAX_LIST_MENTIONS);
  await deleteListMentions(tx, list.listId, changes.removedUserIds);
  await insertListMentions(tx, list, changes.addedUserIds);
  for (const mentionedUserId of changes.addedUserIds) {
    await publishListMentionAdded(tx, list, list.version, {
      listId: list.listId,
      itemId: null,
      mentionedUserId,
      mentionedByUserId: actorUserId,
      mentionedByDisplayName: author.displayName,
    });
  }
};
