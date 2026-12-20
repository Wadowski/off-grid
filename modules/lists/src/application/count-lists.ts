// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { countListGroups } from "../infrastructure/lists/count-list-groups.js";
import { findOwnFamilyIds } from "../infrastructure/shares/find-own-family-ids.js";
import type { ListCounts, ListsActor } from "../types.js";
import { runAsActor } from "./run-as-actor.js";

export const countLists = (db: ModuleDatabase, actor: ListsActor): Promise<ListCounts> =>
  runAsActor(db, actor, async (tx): Promise<ListCounts> => {
    const visibility = {
      userId: actor.userId,
      familyIds: await findOwnFamilyIds(tx, actor.userId),
    };
    return countListGroups(tx, visibility);
  });
