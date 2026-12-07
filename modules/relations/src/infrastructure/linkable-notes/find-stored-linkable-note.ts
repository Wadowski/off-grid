// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { StoredLinkableNote } from "../../types.js";

export const findStoredLinkableNote = async (
  tx: ModuleTransaction,
  noteId: string,
): Promise<StoredLinkableNote | null> =>
  tx.relationsLinkableNote.findUnique({
    where: { noteId },
    select: { sourceVersion: true },
  });
