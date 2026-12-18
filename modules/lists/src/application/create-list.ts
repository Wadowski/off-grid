// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { insertListRow } from "../infrastructure/lists/insert-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import { publishListCreated } from "../events/publish-list-created.js";
import type { CreateListInput, ListOwner, ListRecord, ListsActor } from "../types.js";
import { runAsActor } from "./run-as-actor.js";

export const createList = (
  db: ModuleDatabase,
  actor: ListsActor,
  owner: ListOwner,
  input: CreateListInput,
): Promise<ListRecord> =>
  runAsActor(db, actor, async (tx) => {
    const row = await insertListRow(tx, randomUUID(), owner, input.title, input.listType);
    const list = toListRecord(row);
    await publishListCreated(tx, list);
    return list;
  });
