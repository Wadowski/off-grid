// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listShareAddedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { ListShareRecord } from "../../types.js";
import { toListShareAddedPayload } from "./to-list-share-added-payload.js";

export const publishListShareAdded = (
  tx: ModuleTransaction,
  share: ListShareRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listShareAddedV1,
    { userId: share.ownerUserId, familyId: share.ownerFamilyId, sourceVersion: share.version },
    toListShareAddedPayload(share),
  );
