// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteUpdatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteRecord } from "../../types.js";
import { toNoteUpdatedPayload } from "./to-note-updated-payload.js";

export const publishNoteUpdated = (tx: ModuleTransaction, note: NoteRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteUpdatedV1,
    {
      userId: note.ownerUserId,
      familyId: note.ownerFamilyId,
      sourceVersion: note.version,
    },
    toNoteUpdatedPayload(note),
  );
