// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listRemovedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { ListRecord } from "../types.js";
import { toListRemovedPayload } from "./to-list-removed-payload.js";

export const publishListRemoved = (tx: ModuleTransaction, list: ListRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listRemovedV1,
    {
      userId: list.ownerUserId,
      familyId: list.ownerFamilyId,
      sourceVersion: list.version,
    },
    toListRemovedPayload(list),
  );
