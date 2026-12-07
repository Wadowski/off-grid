// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { LinkableNoteShareOutOfOrderError } from "../../application/errors/linkable-note-share-out-of-order-error.js";
import { findStoredNoteShare } from "../../infrastructure/linkable-note-shares/find-stored-note-share.js";
import { markNoteShareRemoved } from "../../infrastructure/linkable-note-shares/mark-note-share-removed.js";
import type { NoteShareRemoval } from "../../types.js";

export const applyNoteShareRemoved = async (
  tx: ModuleTransaction,
  removal: NoteShareRemoval,
): Promise<void> => {
  const stored = await findStoredNoteShare(tx, removal.noteId, removal.sharedWithUserId);
  if (stored === null || removal.sourceVersion < stored.sourceVersion) {
    return;
  }
  if (removal.sourceVersion > stored.sourceVersion) {
    throw new LinkableNoteShareOutOfOrderError();
  }
  if (stored.isRemoved) {
    return;
  }
  await markNoteShareRemoved(tx, removal);
};
