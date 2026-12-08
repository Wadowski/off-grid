// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareRemovedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteShareRemoval } from "../../types.js";
import { toNoteShareRemovedPayload } from "./to-note-share-removed-payload.js";

export const publishNoteShareRemoved = (
  tx: ModuleTransaction,
  removal: NoteShareRemoval,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteShareRemovedV1,
    {
      userId: removal.ownerUserId,
      familyId: removal.ownerFamilyId,
      sourceVersion: removal.sourceVersion,
    },
    toNoteShareRemovedPayload(removal),
  );
