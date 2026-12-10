// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { patchEditorData } from "./patch-editor-data.js";
import type { NoteDraft, NoteEditorStore } from "../types.js";

export const editNoteDraft = (
  store: NoteEditorStore,
  changes: Partial<NoteDraft>,
  onEdited: () => void,
): void => {
  const current = store.data.current;
  if (current.note?.access === "view") {
    return;
  }
  patchEditorData(store, { draft: { ...current.draft, ...changes } });
  onEdited();
};
