// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import type { ListOutcome, ListRecord, ListsActor } from "../types.js";
import { runAsActor } from "./run-as-actor.js";

export const getList = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListOutcome<ListRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<ListRecord>> => {
    const row = await findListRow(tx, listId);
    return row === null
      ? { outcome: "not-found" }
      : { outcome: "found", value: toListRecord(row) };
  });
