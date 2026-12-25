// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findDefaultListItemStatus } from "../infrastructure/items/find-list-item-status.js";
import type { ListItemOutcome, ListItemRecord, ListsActor } from "../types.js";
import { applyListItemChanges } from "./apply-list-item-changes.js";
import { loadListItem } from "./load-list-item.js";
import { refuseListAccess } from "./access/refuse-list-access.js";
import { runAsActor } from "./run-as-actor.js";

export const setListItemChecked = (
  db: ModuleDatabase,
  actor: ListsActor,
  itemId: string,
  expectedVersion: number,
  checked: boolean,
): Promise<ListItemOutcome<ListItemRecord>> =>
  runAsActor(db, actor, async (tx) => {
    const loaded = await loadListItem(tx, itemId, "live");
    if (loaded === null) {
      return { outcome: "not-found" };
    }
    const refusal = await refuseListAccess(tx, loaded.list, actor.userId, "edit");
    if (refusal !== null) {
      return refusal;
    }
    const target = await findDefaultListItemStatus(tx, loaded.list.listType, checked);
    if (target === null) {
      return { outcome: "invalid", reason: "status" };
    }
    return applyListItemChanges(tx, actor.userId, loaded, {
      expectedVersion,
      status: target.status,
    });
  });
