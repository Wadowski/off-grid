// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { clearSaveTimer } from "./clear-save-timer.js";
import { commitEditorData } from "./commit-editor-data.js";
import { patchEditorData } from "./patch-editor-data.js";
import type { NoteReloadDeps } from "../types.js";

export const reloadNoteEditor = (deps: NoteReloadDeps): void => {
  const { store, noteId, familyId, fetchData } = deps;
  clearSaveTimer(store);
  patchEditorData(store, { loadStatus: "loading" });
  void fetchData(noteId, familyId).then((data) => commitEditorData(store, data));
};
