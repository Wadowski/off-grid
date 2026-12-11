// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { searchNoteHits } from "../../notes/search-note-hits.js";
import { getSessionState } from "../../session/get-session-state.js";
import { SEARCH_FETCH_LIMIT } from "../constants.js";
import type { NoteSearchHit, SearchSourceHits } from "../types.js";
import { viewerUserIdOf } from "./viewer-user-id.js";

export const searchNotes = async (
  query: string,
  signal: AbortSignal,
): Promise<SearchSourceHits<NoteSearchHit>> => {
  const page = await searchNoteHits(query, SEARCH_FETCH_LIMIT, signal);
  const viewerUserId = viewerUserIdOf(getSessionState());
  return {
    items: page.items.map((note) => ({ note, viewerUserId })),
    hasMore: page.nextCursor !== null,
  };
};
