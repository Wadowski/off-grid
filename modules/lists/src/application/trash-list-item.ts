// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishListItemUpdated } from "../events/publish-list-item.js";
import { findListItemStatus } from "../infrastructure/items/find-list-item-status.js";
import { findListItemRow } from "../infrastructure/items/find-list-item-row.js";
import { setListItemTrashed } from "../infrastructure/items/set-list-item-trashed.js";
import { toListItemRecord } from "../infrastructure/items/to-list-item-record.js";
import type { ListItemOutcome, ListItemRecord, ListsActor } from "../types.js";
import { loadListItem } from "./load-list-item.js";
import { refuseListAccess } from "./access/refuse-list-access.js";
import { runAsActor } from "./run-as-actor.js";
import { readMentionsOfItem } from "./mentions/read-mentions-of-item.js";

export const trashListItem = (
  db: ModuleDatabase,
  actor: ListsActor,
  itemId: string,
): Promise<ListItemOutcome<ListItemRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListItemOutcome<ListItemRecord>> => {
    const loaded = await loadListItem(tx, itemId, "live");
    if (loaded === null) {
      return { outcome: "not-found" };
    }
    const refusal = await refuseListAccess(tx, loaded.list, actor.userId, "manage");
    if (refusal !== null) {
      return refusal;
    }
    await setListItemTrashed(tx, itemId, new Date(), actor.userId);
    const row = await findListItemRow(tx, itemId);
    if (row === null) {
      return { outcome: "not-found" };
    }
    const status = await findListItemStatus(tx, loaded.list.listType, row.status);
    const item = toListItemRecord(
      row,
      status?.isDone === true,
      await readMentionsOfItem(tx, itemId),
    );
    await publishListItemUpdated(tx, item);
    return { outcome: "found", value: item };
  });
