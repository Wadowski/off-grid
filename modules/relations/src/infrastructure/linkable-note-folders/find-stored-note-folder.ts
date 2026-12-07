// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { StoredNoteFolder } from "../../types.js";

export const findStoredNoteFolder = async (
  tx: ModuleTransaction,
  folderId: string,
): Promise<StoredNoteFolder | null> =>
  tx.relationsLinkableNoteFolder.findUnique({
    where: { folderId },
    select: { sourceVersion: true },
  });
