// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableNoteFolderOutOfOrderError } from "../../application/errors/linkable-note-folder-out-of-order-error.js";
import { findStoredNoteFolder } from "../../infrastructure/linkable-note-folders/find-stored-note-folder.js";
import { upsertNoteFolder } from "../../infrastructure/linkable-note-folders/upsert-note-folder.js";
import type { NoteFolderUpsert } from "../../types.js";

export const applyNoteFolderUpsert = async (
  tx: ModuleTransaction,
  change: NoteFolderUpsert,
): Promise<void> => {
  const stored = await findStoredNoteFolder(tx, change.folderId);
  const decision = classifySourceVersion(stored?.sourceVersion ?? null, change.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableNoteFolderOutOfOrderError();
  }
  await upsertNoteFolder(tx, change);
};
