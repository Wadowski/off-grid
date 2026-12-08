// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteRemovedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteRecord } from "../../types.js";
import { toNoteRemovedPayload } from "./to-note-removed-payload.js";

export const publishNoteRemoved = (tx: ModuleTransaction, note: NoteRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteRemovedV1,
    {
      userId: note.ownerUserId,
      familyId: note.ownerFamilyId,
      sourceVersion: note.version + 1,
    },
    toNoteRemovedPayload(note),
  );
