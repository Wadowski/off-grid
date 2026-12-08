// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableNoteFolderOutOfOrderError } from "../../application/errors/linkable-note-folder-out-of-order-error.js";
import { findStoredNoteFolder } from "../../infrastructure/linkable-note-folders/find-stored-note-folder.js";
import { markNoteFolderRemoved } from "../../infrastructure/linkable-note-folders/mark-note-folder-removed.js";
import type { NoteFolderRemoval } from "../../types.js";

export const applyNoteFolderRemoval = async (
  tx: ModuleTransaction,
  removal: NoteFolderRemoval,
): Promise<void> => {
  const stored = await findStoredNoteFolder(tx, removal.folderId);
  if (stored === null) {
    return;
  }
  const decision = classifySourceVersion(stored.sourceVersion, removal.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableNoteFolderOutOfOrderError();
  }
  await markNoteFolderRemoved(tx, removal);
};
