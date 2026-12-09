// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import { SMART_VIEW_ALL, SMART_VIEW_ARCHIVED, SMART_VIEW_PINNED } from "./constants.js";
import { toOwnerScope } from "./to-owner-scope.js";
import type { NoteOwner } from "./types.js";

const FOLDERLESS_VIEWS: readonly string[] = [
  SMART_VIEW_ALL,
  SMART_VIEW_PINNED,
  SMART_VIEW_ARCHIVED,
];

export const createNoteInFolder = async (owner: NoteOwner, folder: string): Promise<string> => {
  const note = await webNotesClient.createNote(
    {
      scope: toOwnerScope(owner).scope,
      folderId: FOLDERLESS_VIEWS.includes(folder) ? null : folder,
      title: "",
      content: "",
    },
    toOwnerScope(owner).familyId,
  );
  return note.id;
};
