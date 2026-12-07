// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ActiveNoteShareRow } from "../../types.js";

export const findActiveNoteShares = (
  tx: ModuleTransaction,
  noteIds: readonly string[],
  sharedWithUserId: string,
): Promise<ActiveNoteShareRow[]> =>
  tx.relationsLinkableNoteShare.findMany({
    where: { noteId: { in: [...noteIds] }, sharedWithUserId, isRemoved: false },
    select: { noteId: true, accessType: true },
  }) as Promise<ActiveNoteShareRow[]>;
