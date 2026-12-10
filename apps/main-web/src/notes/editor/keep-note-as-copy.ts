// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toOwnerScope } from "../to-owner-scope.js";
import type { NoteCreateRequest, NoteDraft, NoteOwner } from "../types.js";
import type { webNotesClient } from "../../api/web-api-client.js";

export const keepNoteAsCopy = async (
  createNote: typeof webNotesClient.createNote,
  owner: NoteOwner,
  folderId: string | null,
  draft: NoteDraft,
  copyTitle: string,
): Promise<string> => {
  const scope = toOwnerScope(owner);
  const request: NoteCreateRequest = {
    scope: scope.scope,
    folderId,
    title: copyTitle,
    content: draft.content,
  };
  const copy = await createNote(request, scope.familyId);
  return copy.id;
};
