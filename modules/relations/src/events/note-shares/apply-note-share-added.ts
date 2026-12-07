// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableNoteShareOutOfOrderError } from "../../application/errors/linkable-note-share-out-of-order-error.js";
import { findStoredNoteShare } from "../../infrastructure/linkable-note-shares/find-stored-note-share.js";
import { upsertNoteShare } from "../../infrastructure/linkable-note-shares/upsert-note-share.js";
import type { NoteShareUpsert } from "../../types.js";

export const applyNoteShareAdded = async (
  tx: ModuleTransaction,
  change: NoteShareUpsert,
): Promise<void> => {
  const stored = await findStoredNoteShare(tx, change.noteId, change.sharedWithUserId);
  const decision = classifySourceVersion(stored?.sourceVersion ?? null, change.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableNoteShareOutOfOrderError();
  }
  await upsertNoteShare(tx, change);
};
