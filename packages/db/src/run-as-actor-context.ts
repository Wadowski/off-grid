// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ActorContext, ModuleDatabase, ModuleTransaction } from "./types.js";
import { withFamilyContext } from "./with-family-context.js";
import { withUserContext } from "./with-user-context.js";

export const runAsActorContext = <Value>(
  db: ModuleDatabase,
  actor: ActorContext,
  run: (tx: ModuleTransaction) => Promise<Value>,
): Promise<Value> =>
  db.$transaction(async (tx) => {
    await withUserContext(tx, actor.userId);
    if (actor.familyId !== null) {
      await withFamilyContext(tx, actor.familyId);
    }
    return run(tx);
  });
