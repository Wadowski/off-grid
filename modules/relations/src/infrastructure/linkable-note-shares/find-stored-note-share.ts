// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { StoredNoteShare } from "../../types.js";

export const findStoredNoteShare = async (
  tx: ModuleTransaction,
  noteId: string,
  sharedWithUserId: string,
): Promise<StoredNoteShare | null> =>
  tx.relationsLinkableNoteShare.findUnique({
    where: { noteId_sharedWithUserId: { noteId, sharedWithUserId } },
    select: { sourceVersion: true, isRemoved: true },
  });
