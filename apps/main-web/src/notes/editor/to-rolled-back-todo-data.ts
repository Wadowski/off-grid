// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData } from "../types.js";

export const toRolledBackTodoData = (
  data: NoteEditorData,
  optimisticContent: string,
  savedContent: string,
): NoteEditorData => {
  if (data.saved === null) {
    return data;
  }
  return {
    ...data,
    draft: {
      ...data.draft,
      content: data.draft.content === optimisticContent ? savedContent : data.draft.content,
    },
    saved: { ...data.saved, content: savedContent },
    inFlight: false,
    failed: true,
  };
};
