// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { meetsAccess } from "../domain/lists/meets-access.js";
import { publishListUpdated } from "../events/publish-list-updated.js";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import { updateListFields } from "../infrastructure/lists/update-list-fields.js";
import type { ListOutcome, ListRecord, ListsActor, UpdateListInput } from "../types.js";
import { loadListAccess } from "./access/load-list-access.js";
import { VersionConflictError } from "./errors/version-conflict-error.js";
import { runAsActor } from "./run-as-actor.js";
import { syncListTitleMentions } from "./mentions/sync-list-title-mentions.js";
import { readMentionsOfList } from "./mentions/read-mentions-of-list.js";

export const updateList = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
  input: UpdateListInput,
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
    if (!meetsAccess(level, "edit")) {
      return { outcome: "forbidden" };
    }
    if (input.archived !== undefined && !meetsAccess(level, "manage")) {
      return { outcome: "forbidden" };
    }
    const updated = await updateListFields(tx, listId, input.expectedVersion, {
      title: input.title,
      archived: input.archived,
    });
    if (updated === 0) {
      throw new VersionConflictError(existing.version);
    }
    const row = await findListRow(tx, listId);
    if (row === null) {
      return { outcome: "not-found" };
    }
    if (input.title !== undefined) {
      await syncListTitleMentions(tx, actor.userId, row, input.title);
    }
    const list = toListRecord(row, await readMentionsOfList(tx, row.listId));
    await publishListUpdated(tx, list);
    return { outcome: "found", value: list };
  });
