// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow, NoteOwner } from "../../types.js";

export const folderOwner = (folder: NoteFolderRow): NoteOwner => ({
  ownerUserId: folder.userId,
  ownerFamilyId: folder.familyId,
});
