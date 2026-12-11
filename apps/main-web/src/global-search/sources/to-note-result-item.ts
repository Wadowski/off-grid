// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSearchHit, SearchResultItem } from "../types.js";
import { toNoteSearchTarget } from "./to-note-search-target.js";

export const toNoteResultItem = (hit: NoteSearchHit): SearchResultItem => ({
  sourceId: "notes",
  key: `notes:${hit.note.id}`,
  title: hit.note.title,
  subtitle: hit.note.excerpt === "" ? null : { kind: "text", value: hit.note.excerpt },
  iconKind: "note",
  target: toNoteSearchTarget(hit),
});
