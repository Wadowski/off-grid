// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleTransaction } from "@offgrid/db";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import type { DirectoryEntry, ListRow, ListsActor } from "../../types.js";

export const findShareTarget = async (
  tx: ModuleTransaction,
  list: ListRow,
  actor: ListsActor,
  targetUserId: string,
): Promise<DirectoryEntry | null> => {
  if (targetUserId === actor.userId || targetUserId === list.userId) {
    return null;
  }
  const [entry] = await findDirectoryEntries(tx, [targetUserId]);
  return entry ?? null;
};
