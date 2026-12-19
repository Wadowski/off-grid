// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listShareRemovedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { ListShareRemoval } from "../../types.js";
import { toListShareRemovedPayload } from "./to-list-share-removed-payload.js";

export const publishListShareRemoved = (
  tx: ModuleTransaction,
  removal: ListShareRemoval,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listShareRemovedV1,
    {
      userId: removal.ownerUserId,
      familyId: removal.ownerFamilyId,
      sourceVersion: removal.sourceVersion,
    },
    toListShareRemovedPayload(removal),
  );
