// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext } from "@offgrid/db";
import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";

export const runAsActor = <Value>(
  db: ModuleDatabase,
  actorUserId: string,
  run: (tx: ModuleTransaction) => Promise<Value>,
): Promise<Value> =>
  db.$transaction(async (tx) => {
    await withUserContext(tx, actorUserId);
    return run(tx);
  });
