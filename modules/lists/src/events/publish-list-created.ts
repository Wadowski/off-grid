// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listCreatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { ListRecord } from "../types.js";
import { toListCreatedPayload } from "./to-list-created-payload.js";

export const publishListCreated = (tx: ModuleTransaction, list: ListRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listCreatedV1,
    {
      userId: list.ownerUserId,
      familyId: list.ownerFamilyId,
      sourceVersion: list.version,
    },
    toListCreatedPayload(list),
  );
