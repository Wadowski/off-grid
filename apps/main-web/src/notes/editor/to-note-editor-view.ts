// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { canToggleTodo as isTodoToggleAllowed } from "./can-toggle-todo.js";
import { toSaveRequest } from "./to-save-request.js";
import { toSaveStatus } from "./to-save-status.js";
import type { NoteEditorData, NoteEditorView } from "../types.js";

export const toNoteEditorView = (data: NoteEditorData): NoteEditorView => {
  const hasUnsavedChanges = data.saved !== null && toSaveRequest(data.draft, data.saved) !== null;
  return {
    loadStatus: data.loadStatus,
    note: data.note,
    draft: data.draft,
    saveStatus: toSaveStatus({
      hasUnsavedChanges,
      inFlight: data.inFlight,
      failed: data.failed,
      conflict: data.conflict,
    }),
    readOnly: data.note?.access === "view",
    canToggleTodo: isTodoToggleAllowed(data),
  };
};
