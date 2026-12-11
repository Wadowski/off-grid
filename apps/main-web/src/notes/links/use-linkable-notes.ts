// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { usePagedItems } from "../../files/use-paged-items.js";
import { useDebouncedValue } from "../use-debounced-value.js";
import { LINKABLE_NOTES_SEARCH_DEBOUNCE_MS } from "../constants.js";
import { listLinkableNotesPage } from "../list-linkable-notes-page.js";
import type { NoteListItem, NotesListPage } from "../types.js";
import type { PagedItemsState } from "../../files/types.js";

export const useLinkableNotes = (
  searchText: string,
  familyId: string | undefined,
): PagedItemsState<NoteListItem> => {
  const query = useDebouncedValue(searchText.trim(), LINKABLE_NOTES_SEARCH_DEBOUNCE_MS);
  const load = useCallback(
    async (cursor: string | null) => {
      const page: NotesListPage = await listLinkableNotesPage(query, familyId, cursor);
      return { items: page.items, nextCursor: page.nextCursor };
    },
    [query, familyId],
  );
  return usePagedItems(`linkable-notes:${familyId ?? "personal"}:${query}`, load);
};
