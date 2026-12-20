// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import type { ListOutcome, ListRecord, ListsActor } from "../types.js";
import { loadListAccess } from "./access/load-list-access.js";
import { runAsActor } from "./run-as-actor.js";
import { readMentionsOfList } from "./mentions/read-mentions-of-list.js";

export const getList = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListOutcome<ListRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<ListRecord>> => {
    const row = await findListRow(tx, listId);
    if (row === null || (await loadListAccess(tx, row, actor.userId)) === null) {
      return { outcome: "not-found" };
    }
    return {
      outcome: "found",
      value: toListRecord(row, await readMentionsOfList(tx, listId)),
    };
  });
