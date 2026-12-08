// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteRemovedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteRecord } from "../../types.js";

export const publishNoteRemoved = (tx: ModuleTransaction, note: NoteRecord): Promise<number> => {
  const removedVersion = note.version + 1;
  return publishOwnedEvent(
    rawSqlExecutor(tx),
    noteRemovedV1,
    {
      userId: note.ownerUserId,
      familyId: note.ownerFamilyId,
      sourceVersion: removedVersion,
    },
    {
      noteId: note.id,
      ownerUserId: note.ownerUserId,
      ownerFamilyId: note.ownerFamilyId,
      version: removedVersion,
    },
  );
};
