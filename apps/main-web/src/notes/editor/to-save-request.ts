// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteDraft, NoteSavedSnapshot, NoteUpdateRequest } from "../types.js";

export const toSaveRequest = (
  draft: NoteDraft,
  saved: NoteSavedSnapshot,
): NoteUpdateRequest | null => {
  const titleChanged = draft.title !== saved.title;
  const contentChanged = draft.content !== saved.content;
  if (!titleChanged && !contentChanged) {
    return null;
  }
  return {
    expectedVersion: saved.version,
    ...(titleChanged ? { title: draft.title } : {}),
    ...(contentChanged ? { content: draft.content } : {}),
  };
};
