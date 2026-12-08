// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { readFamilyMemberIds } from "../../infrastructure/mentions/read-family-member-ids.js";
import { readShareUserIds } from "../../infrastructure/mentions/read-share-user-ids.js";
import type { NoteRecord } from "../../types.js";

const readOwnerOrMemberIds = (tx: ModuleTransaction, note: NoteRecord): Promise<string[]> => {
  if (note.ownerFamilyId !== null) {
    return readFamilyMemberIds(tx, note.ownerFamilyId);
  }
  return Promise.resolve(note.ownerUserId === null ? [] : [note.ownerUserId]);
};

export const readAudienceUserIds = async (
  tx: ModuleTransaction,
  note: NoteRecord,
): Promise<string[]> => {
  const ownerOrMemberIds = await readOwnerOrMemberIds(tx, note);
  const shareUserIds = await readShareUserIds(tx, note.id);
  return [...new Set([...ownerOrMemberIds, ...shareUserIds])];
};
