// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { meetsAccess } from "../domain/lists/meets-access.js";
import { publishListUpdated } from "../events/publish-list-updated.js";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { setListTrashed } from "../infrastructure/lists/set-list-trashed.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import type { ListOutcome, ListRecord, ListsActor } from "../types.js";
import { loadListAccess } from "./access/load-list-access.js";
import { runAsActor } from "./run-as-actor.js";
import { readMentionsOfList } from "./mentions/read-mentions-of-list.js";

export const trashList = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListOutcome<ListRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<ListRecord>> => {
    const existing = await findListRow(tx, listId);
    if (existing === null || existing.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const level = await loadListAccess(tx, existing, actor.userId);
    if (level === null) {
      return { outcome: "not-found" };
    }
    if (!meetsAccess(level, "manage")) {
      return { outcome: "forbidden" };
    }
    const changed = await setListTrashed(tx, listId, new Date());
    if (changed === 0) {
      return { outcome: "not-found" };
    }
    const row = await findListRow(tx, listId);
    if (row === null) {
      return { outcome: "not-found" };
    }
    const list = toListRecord(row, await readMentionsOfList(tx, listId));
    await publishListUpdated(tx, list);
    return { outcome: "found", value: list };
  });
