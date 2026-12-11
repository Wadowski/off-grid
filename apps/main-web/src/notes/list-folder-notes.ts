// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import { SMART_VIEW_TRASH } from "./constants.js";
import { listTrashNotes } from "./list-trash-notes.js";
import { toFolderNoteOptions } from "./to-folder-note-options.js";
import { toOwnerScope } from "./to-owner-scope.js";
import type { FolderNotesRequest } from "./types.js";

export const listFolderNotes = (request: FolderNotesRequest, cursor: string | null) => {
  if (request.folder === SMART_VIEW_TRASH) {
    return listTrashNotes(cursor, toOwnerScope(request.owner).familyId);
  }
  return webNotesClient.listNotes(
    toFolderNoteOptions(request, cursor),
    toOwnerScope(request.owner).familyId,
  );
};
