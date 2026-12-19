// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { canShareList } from "../../domain/shares/can-share-list.js";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { findListShareRowsOfList } from "../../infrastructure/shares/find-list-share-rows-of-list.js";
import { toListShareRecord } from "../../infrastructure/shares/to-list-share-record.js";
import type { ListSharesOutcome, ListsActor } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { runAsActor } from "../run-as-actor.js";
import { displayNameOf } from "./display-name-of.js";

export const listListShares = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListSharesOutcome> =>
  runAsActor(db, actor, async (tx): Promise<ListSharesOutcome> => {
    const list = await findListRow(tx, listId);
    if (list === null || list.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const level = await loadListAccess(tx, list, actor.userId);
    if (level === null) {
      return { outcome: "not-found" };
    }
    if (!canShareList(level)) {
      return { outcome: "forbidden" };
    }
    const rows = await findListShareRowsOfList(tx, listId);
    const entries = await findDirectoryEntries(
      tx,
      rows.map((row) => row.sharedWithUserId),
    );
    return {
      outcome: "found",
      value: rows.map((row) =>
        toListShareRecord(row, displayNameOf(entries, row.sharedWithUserId)),
      ),
    };
  });
