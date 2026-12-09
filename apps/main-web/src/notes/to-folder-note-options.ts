// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListOptions } from "./types.js";
import { NOTES_PAGE_SIZE } from "./constants.js";
import { toFolderViewOption } from "./to-folder-view-option.js";
import { toOpenTodosOption } from "./to-open-todos-option.js";
import { toSearchOption } from "./to-search-option.js";
import { toOwnerScope } from "./to-owner-scope.js";
import { toTagOption } from "./to-tag-option.js";
import type { FolderNotesRequest } from "./types.js";

export const toFolderNoteOptions = (
  { owner, folder, query }: FolderNotesRequest,
  cursor: string | null,
): NoteListOptions => ({
  scope: toOwnerScope(owner).scope,
  limit: NOTES_PAGE_SIZE,
  sort: query.sort,
  direction: query.direction,
  ...(cursor === null ? {} : { cursor }),
  ...toSearchOption(query.search),
  ...toTagOption(query.tags),
  ...toOpenTodosOption(query.openTodosOnly),
  ...toFolderViewOption(folder),
});
