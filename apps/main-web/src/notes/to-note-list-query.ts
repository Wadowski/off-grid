// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SMART_VIEW_TRASH } from "./constants.js";
import { toFolderFilter } from "./to-folder-filter.js";
import { toOwnerScope } from "./to-owner-scope.js";
import { toSortOrder } from "./to-sort-order.js";
import type { NoteSelection, NotesListRequest, NotesListSortValue } from "./types.js";

export const toNoteListQuery = (
  selection: NoteSelection,
  filterText: string,
  sort: NotesListSortValue,
): NotesListRequest | null => {
  if (selection.folder === SMART_VIEW_TRASH) {
    return null;
  }
  const { scope, familyId } = toOwnerScope(selection.owner);
  const text = filterText.trim();
  const tagFilter = selection.tags.length === 0 ? {} : { tag: [...selection.tags] };
  const textFilter = text.length === 0 ? toSortOrder(sort) : { q: text };
  return {
    options: { scope, ...toFolderFilter(selection.folder), ...tagFilter, ...textFilter },
    familyId,
  };
};
