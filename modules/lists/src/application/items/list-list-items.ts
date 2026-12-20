// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import { findAllItemStatuses } from "../../infrastructure/search/find-all-item-statuses.js";
import { findLiveListItemRows } from "../../infrastructure/items/find-live-list-item-rows.js";
import { readItemMentions } from "../mentions/read-item-mentions.js";
import { toListItemRecord } from "../../infrastructure/items/to-list-item-record.js";
import type { ListItemOutcome, ListItemRecord, ListsActor } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { runAsActor } from "../run-as-actor.js";

export const listListItems = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListItemOutcome<ListItemRecord[]>> =>
  runAsActor(db, actor, async (tx): Promise<ListItemOutcome<ListItemRecord[]>> => {
    const list = await findListRow(tx, listId);
    if (
      list === null ||
      list.deletedAt !== null ||
      (await loadListAccess(tx, list, actor.userId)) === null
    ) {
      return { outcome: "not-found" };
    }
    const doneKeys = new Set(
      (await findAllItemStatuses(tx))
        .filter((status) => status.isDone)
        .map((status) => `${status.listType}:${status.status}`),
    );
    const rows = await findLiveListItemRows(tx, listId);
    const mentions = await readItemMentions(
      tx,
      rows.map((row) => row.itemId),
    );
    const records = rows.map((row) =>
      toListItemRecord(
        row,
        doneKeys.has(`${row.listType}:${row.status}`),
        mentions.get(row.itemId) ?? [],
      ),
    );
    return {
      outcome: "found",
      value: [
        ...records.filter((record) => !record.checked),
        ...records.filter((record) => record.checked),
      ],
    };
  });
