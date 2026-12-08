// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { DirectoryEntry } from "../../types.js";

export const findDirectoryEntries = async (
  tx: ModuleTransaction,
  userIds: readonly string[],
): Promise<DirectoryEntry[]> =>
  tx.notesUserDirectory.findMany({
    where: { userId: { in: [...userIds] } },
    select: { userId: true, displayName: true },
  });
