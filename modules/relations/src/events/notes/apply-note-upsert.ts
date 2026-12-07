// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableNoteOutOfOrderError } from "../../application/errors/linkable-note-out-of-order-error.js";
import { findStoredLinkableNote } from "../../infrastructure/linkable-notes/find-stored-linkable-note.js";
import { upsertLinkableNote } from "../../infrastructure/linkable-notes/upsert-linkable-note.js";
import type { LinkableNoteUpsert } from "../../types.js";

export const applyNoteUpsert = async (
  tx: ModuleTransaction,
  change: LinkableNoteUpsert,
): Promise<void> => {
  const stored = await findStoredLinkableNote(tx, change.noteId);
  const decision = classifySourceVersion(stored?.sourceVersion ?? null, change.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableNoteOutOfOrderError();
  }
  await upsertLinkableNote(tx, change);
};
