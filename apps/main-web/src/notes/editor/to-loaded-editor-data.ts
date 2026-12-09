// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData, NoteRecord } from "../types.js";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";

export const toLoadedEditorData = (note: NoteRecord): NoteEditorData => ({
  ...EMPTY_NOTE_EDITOR_DATA,
  loadStatus: "ready",
  note,
  saved: { title: note.title, content: note.content, version: note.version },
  draft: { title: note.title, content: note.content },
});
