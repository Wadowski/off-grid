// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableNoteOutOfOrderError } from "../../application/errors/linkable-note-out-of-order-error.js";
import { deleteCrossEntityLinksOf } from "../../infrastructure/cross-entity-links/delete-cross-entity-links-of.js";
import { deleteNoteSharesOf } from "../../infrastructure/linkable-note-shares/delete-note-shares-of.js";
import { findStoredLinkableNote } from "../../infrastructure/linkable-notes/find-stored-linkable-note.js";
import { markLinkableNoteRemoved } from "../../infrastructure/linkable-notes/mark-linkable-note-removed.js";
import type { LinkableNoteRemoval } from "../../types.js";

export const applyNoteRemoval = async (
  tx: ModuleTransaction,
  removal: LinkableNoteRemoval,
): Promise<void> => {
  const stored = await findStoredLinkableNote(tx, removal.noteId);
  if (stored === null) {
    return;
  }
  const decision = classifySourceVersion(stored.sourceVersion, removal.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableNoteOutOfOrderError();
  }
  await markLinkableNoteRemoved(tx, removal);
  await deleteNoteSharesOf(tx, removal.noteId);
  await deleteCrossEntityLinksOf(tx, { entityType: "note", entityId: removal.noteId });
};
