// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSearchHit, SearchSource } from "../types.js";
import { openNoteResult } from "./open-note-result.js";
import { searchNotes } from "./search-notes.js";
import { toNoteResultItem } from "./to-note-result-item.js";

export const notesSource: SearchSource<NoteSearchHit> = {
  id: "notes",
  labelTextId: "shell.search.groups.notes",
  search: searchNotes,
  toResultItem: toNoteResultItem,
  open: openNoteResult,
};
