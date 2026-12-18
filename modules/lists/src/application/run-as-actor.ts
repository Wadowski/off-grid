// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, withUserContext } from "@offgrid/db";
import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { ListsActor } from "../types.js";

export const runAsActor = <Value>(
  db: ModuleDatabase,
  actor: ListsActor,
  run: (tx: ModuleTransaction) => Promise<Value>,
): Promise<Value> =>
  db.$transaction(async (tx) => {
    await withUserContext(tx, actor.userId);
    if (actor.familyId !== null) {
      await withFamilyContext(tx, actor.familyId);
    }
    return run(tx);
  });
