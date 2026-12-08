// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteOwner } from "../../types.js";

export const findSiblingNameTaken = async (
  tx: ModuleTransaction,
  owner: NoteOwner,
  parentId: string | null,
  name: string,
  excludedFolderId: string | null,
): Promise<boolean> => {
  const sibling = await tx.notesFolder.findFirst({
    where: {
      userId: owner.ownerUserId,
      familyId: owner.ownerFamilyId,
      parentId,
      deletedAt: null,
      name: { equals: name, mode: "insensitive" },
      ...(excludedFolderId === null ? {} : { folderId: { not: excludedFolderId } }),
    },
    select: { folderId: true },
  });
  return sibling !== null;
};
