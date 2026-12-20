// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishListMentionAdded } from "../../events/mentions/publish-list-mention-added.js";
import { resolveMentionChanges } from "../../domain/mentions/resolve-mention-changes.js";
import { deleteItemMentions } from "../../infrastructure/mentions/delete-item-mentions.js";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import { insertItemMentions } from "../../infrastructure/mentions/insert-item-mentions.js";
import { readStoredItemMentionUserIds } from "../../infrastructure/mentions/read-stored-item-mention-user-ids.js";
import { MAX_LIST_MENTIONS } from "../../constants.js";
import type { ListItemRow, ListRow } from "../../types.js";
import { readListMentionAudience } from "./read-list-mention-audience.js";

export const syncItemTextMentions = async (
  tx: ModuleTransaction,
  actorUserId: string,
  list: ListRow,
  item: ListItemRow,
  text: string,
): Promise<void> => {
  const [author] = await findActiveDisplayNames(tx, [actorUserId]);
  if (author === undefined) {
    return;
  }
  const audience = await readListMentionAudience(tx, list, actorUserId);
  const storedUserIds = await readStoredItemMentionUserIds(tx, item.itemId);
  const changes = resolveMentionChanges(text, audience, storedUserIds, MAX_LIST_MENTIONS);
  await deleteItemMentions(tx, item.itemId, changes.removedUserIds);
  await insertItemMentions(tx, item, changes.addedUserIds);
  for (const mentionedUserId of changes.addedUserIds) {
    await publishListMentionAdded(tx, list, item.version, {
      listId: list.listId,
      itemId: item.itemId,
      mentionedUserId,
      mentionedByUserId: actorUserId,
      mentionedByDisplayName: author.displayName,
    });
  }
};
