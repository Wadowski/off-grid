// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { normalizeListItemText } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { publishListItemCreated } from "../events/publish-list-item.js";
import {
  findDefaultListItemStatus,
  findListItemStatus,
} from "../infrastructure/items/find-list-item-status.js";
import { insertListItemRow } from "../infrastructure/items/insert-list-item-row.js";
import { nextListItemPosition } from "../infrastructure/items/next-list-item-position.js";
import { toListItemRecord } from "../infrastructure/items/to-list-item-record.js";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import type { CreateListItemInput, ListItemOutcome, ListItemRecord, ListsActor } from "../types.js";
import { refuseListAccess } from "./access/refuse-list-access.js";
import { runAsActor } from "./run-as-actor.js";
import { syncItemTextMentions } from "./mentions/sync-item-text-mentions.js";
import { readMentionsOfItem } from "./mentions/read-mentions-of-item.js";

export const createListItem = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
  input: CreateListItemInput,
): Promise<ListItemOutcome<ListItemRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListItemOutcome<ListItemRecord>> => {
    const list = await findListRow(tx, listId);
    if (list === null || list.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const refusal = await refuseListAccess(tx, list, actor.userId, "edit");
    if (refusal !== null) {
      return refusal;
    }
    const status =
      input.status === undefined
        ? await findDefaultListItemStatus(tx, list.listType, false)
        : await findListItemStatus(tx, list.listType, input.status);
    if (status === null) {
      return { outcome: "invalid", reason: "status" };
    }
    const row = await insertListItemRow(tx, {
      itemId: randomUUID(),
      listId,
      listType: list.listType,
      familyId: list.familyId,
      userId: list.userId,
      text: input.text,
      normalizedText: normalizeListItemText(input.text),
      status: status.status,
      position: await nextListItemPosition(tx, listId),
      actorUserId: actor.userId,
    });
    await syncItemTextMentions(tx, actor.userId, list, row, input.text);
    const item = toListItemRecord(row, status.isDone, await readMentionsOfItem(tx, row.itemId));
    await publishListItemCreated(tx, item);
    return { outcome: "found", value: item };
  });
