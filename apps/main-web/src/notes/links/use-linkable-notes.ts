// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useMemo } from "react";
import { useSession } from "../../session/use-session.js";
import { usePagedItems } from "../../files/use-paged-items.js";
import { useDebouncedValue } from "../use-debounced-value.js";
import { LINKABLE_NOTES_SEARCH_DEBOUNCE_MS } from "../constants.js";
import { listLinkableNotesPage } from "../list-linkable-notes-page.js";
import type { NoteListItem, NotesListPage } from "../types.js";
import type { PagedItemsState } from "../../files/types.js";
import { toMyLinkableNotes } from "./to-my-linkable-notes.js";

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
  const session = useSession();
  const userId = session.status === "signedIn" ? session.user.id : null;
  const paged = usePagedItems(`linkable-notes:${familyId ?? "personal"}:${query}`, load);
  const items = useMemo(
    () => (userId === null ? [] : toMyLinkableNotes(paged.items, userId, familyId)),
    [paged.items, userId, familyId],
  );
  return { ...paged, items };
};
