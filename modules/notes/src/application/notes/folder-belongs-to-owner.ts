// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isSameOwner } from "../../domain/notes/is-same-owner.js";
import { findLiveFolderOwner } from "../../infrastructure/notes/find-live-folder-owner.js";
import type { NoteOwner } from "../../types.js";

export const folderBelongsToOwner = async (
  tx: ModuleTransaction,
  folderId: string,
  owner: NoteOwner,
): Promise<boolean> => {
  const folderOwner = await findLiveFolderOwner(tx, folderId);
  return folderOwner !== null && isSameOwner(folderOwner, owner);
};
