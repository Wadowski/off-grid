// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import { TODO_LIST_PAGE_SIZE } from "./constants.js";
import { toOwnerScope } from "./to-owner-scope.js";
import type { NoteOwner, NotesListPage } from "./types.js";

export const listTodoNotesPage = (
  owner: NoteOwner,
  cursor: string | null,
): Promise<NotesListPage> => {
  const { scope, familyId } = toOwnerScope(owner);
  return webNotesClient.listNotes(
    {
      scope,
      todo: "true",
      sort: "due",
      direction: "asc",
      limit: TODO_LIST_PAGE_SIZE,
      ...(cursor === null ? {} : { cursor }),
    },
    familyId,
  );
};
