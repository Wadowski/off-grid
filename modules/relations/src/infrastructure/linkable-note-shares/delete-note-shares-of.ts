// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteNoteSharesOf = async (tx: ModuleTransaction, noteId: string): Promise<void> => {
  await tx.relationsLinkableNoteShare.deleteMany({ where: { noteId } });
};
