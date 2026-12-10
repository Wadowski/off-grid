// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData, NoteRecord } from "../types.js";

export const toAdoptedTodoData = (
  data: NoteEditorData,
  note: NoteRecord,
  optimisticContent: string,
): NoteEditorData => ({
  ...data,
  note,
  saved: { title: note.title, content: note.content, version: note.version },
  draft: {
    ...data.draft,
    content: data.draft.content === optimisticContent ? note.content : data.draft.content,
  },
  inFlight: false,
  failed: false,
});
