// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { saveNoteEdit } from "./save-note-edit.js";
import { patchEditorData } from "./patch-editor-data.js";
import { toSaveRequest } from "./to-save-request.js";
import { toSavedSnapshot } from "./to-saved-snapshot.js";
import type { NoteSaveDeps } from "../types.js";

export const runNoteSave = async (deps: NoteSaveDeps): Promise<void> => {
  const { store, noteId, familyId, updateNote, notifyChanged } = deps;
  const current = store.data.current;
  if (current.saved === null || current.note === null || current.note.access === "view") {
    return;
  }
  if (current.inFlight || current.conflict) {
    return;
  }
  const request = toSaveRequest(current.draft, current.saved);
  if (request === null) {
    return;
  }
  patchEditorData(store, { inFlight: true, failed: false });
  const outcome = await saveNoteEdit(updateNote, noteId, familyId, request);
  if (outcome.kind === "conflict") {
    patchEditorData(store, { inFlight: false, conflict: true });
    return;
  }
  if (outcome.kind === "failed") {
    patchEditorData(store, { inFlight: false, failed: true });
    return;
  }
  notifyChanged();
  const saved = toSavedSnapshot(current.saved, request, outcome.note.version);
  patchEditorData(store, { inFlight: false, note: outcome.note, saved });
  if (toSaveRequest(store.data.current.draft, saved) !== null) {
    await runNoteSave(deps);
  }
};
