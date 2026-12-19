// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../../api/web-api-client.js";
import type { ShareLoaders } from "../../shares/types.js";

export const NOTE_SHARE_LOADERS: ShareLoaders = {
  listShares: (noteId, familyId) => webNotesClient.listNoteShares(noteId, familyId),
  shareResource: (noteId, userId, level, familyId) =>
    webNotesClient.shareNote(noteId, { sharedWithUserId: userId, accessType: level }, familyId),
  changeShare: (noteId, userId, level, familyId) =>
    webNotesClient.updateNoteShare(noteId, userId, { accessType: level }, familyId),
  removeShare: (noteId, userId, familyId) =>
    webNotesClient.removeNoteShare(noteId, userId, familyId),
};
