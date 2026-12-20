// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { meetsAccess } from "../../domain/lists/meets-access.js";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import { toListRecord } from "../../infrastructure/lists/to-list-record.js";
import type { ListsActor, ShoppingListOutcome } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { readMentionsOfList } from "../mentions/read-mentions-of-list.js";
import { runAsActor } from "../run-as-actor.js";

export const loadShoppingListForEvent = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ShoppingListOutcome> =>
  runAsActor(db, actor, async (tx): Promise<ShoppingListOutcome> => {
    const row = await findListRow(tx, listId);
    if (row === null || row.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const level = await loadListAccess(tx, row, actor.userId);
    if (level === null) {
      return { outcome: "not-found" };
    }
    if (!meetsAccess(level, "edit")) {
      return { outcome: "forbidden" };
    }
    if (row.listType !== "shopping") {
      return { outcome: "not-shopping" };
    }
    return { outcome: "found", value: toListRecord(row, await readMentionsOfList(tx, row.listId)) };
  });
