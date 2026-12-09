// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAddedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteShareRecord } from "../../types.js";
import { toNoteShareAddedPayload } from "./to-note-share-added-payload.js";

export const publishNoteShareAdded = (
  tx: ModuleTransaction,
  share: NoteShareRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteShareAddedV1,
    { userId: share.ownerUserId, familyId: share.ownerFamilyId, sourceVersion: share.version },
    toNoteShareAddedPayload(share),
  );
