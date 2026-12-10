// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData } from "../types.js";

export const toOptimisticTodoData = (data: NoteEditorData, content: string): NoteEditorData => {
  if (data.saved === null) {
    return data;
  }
  return {
    ...data,
    draft: { ...data.draft, content },
    saved: { ...data.saved, content },
    inFlight: true,
    failed: false,
  };
};
