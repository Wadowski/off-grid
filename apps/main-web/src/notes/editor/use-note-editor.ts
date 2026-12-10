// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import { webNotesClient } from "../../api/web-api-client.js";
import { NOTE_AUTOSAVE_DEBOUNCE_MS, EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { notifyNotesChanged } from "../notify-notes-changed.js";
import { toOwnerScope } from "../to-owner-scope.js";
import type { NoteEditorData, NoteEditorState, NoteEditorStore, NoteOwner } from "../types.js";
import { clearSaveTimer } from "./clear-save-timer.js";
import { commitEditorData } from "./commit-editor-data.js";
import { editNoteDraft } from "./edit-note-draft.js";
import { fetchConflictNoteEditorData } from "./fetch-conflict-note-editor-data.js";
import { fetchNoteEditorData } from "./fetch-note-editor-data.js";
import { flushNoteSave } from "./flush-note-save.js";
import { reloadNoteEditor } from "./reload-note-editor.js";
import { runKeepMineAsCopy } from "./run-keep-mine-as-copy.js";
import { runNoteSave } from "./run-note-save.js";
import { runNoteTodoToggle } from "./run-note-todo-toggle.js";
import { scheduleNoteSave } from "./schedule-note-save.js";
import { toNoteEditorView } from "./to-note-editor-view.js";

export const useNoteEditor = (noteId: string, owner: NoteOwner): NoteEditorState => {
  const familyId = toOwnerScope(owner).familyId;
  const [data, setData] = useState<NoteEditorData>(EMPTY_NOTE_EDITOR_DATA);
  const dataRef = useRef<NoteEditorData>(EMPTY_NOTE_EDITOR_DATA);
  const timerRef = useRef<number | null>(null);
  const store: NoteEditorStore = {
    data: dataRef,
    timer: timerRef,
    setData: (next) => setData(next),
  };
  const saveDeps = {
    store,
    noteId,
    familyId,
    updateNote: webNotesClient.updateNote,
    notifyChanged: notifyNotesChanged,
  };
  const save = (): Promise<void> => runNoteSave(saveDeps);
  const scheduleSave = (): void => scheduleNoteSave(store, save, NOTE_AUTOSAVE_DEBOUNCE_MS);
  const flush = (): void => flushNoteSave(saveDeps);
  const reload = (): void =>
    reloadNoteEditor({ store, noteId, familyId, fetchData: fetchNoteEditorData });
  const toggleTodo = (todoIndex: number, checked: boolean): void =>
    void runNoteTodoToggle(
      {
        store,
        noteId,
        familyId,
        toggleNoteTodo: webNotesClient.toggleNoteTodo,
        notifyChanged: notifyNotesChanged,
        save,
        reloadAfterConflict: () =>
          reloadNoteEditor({ store, noteId, familyId, fetchData: fetchConflictNoteEditorData }),
      },
      todoIndex,
      checked,
    );

  useEffect(() => {
    void fetchNoteEditorData(noteId, familyId).then((loaded) => commitEditorData(store, loaded));
    return () => {
      clearSaveTimer(store);
      void save();
    };
  }, [noteId, familyId]);

  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [noteId, familyId]);

  const view = toNoteEditorView(data);
  return {
    ...view,
    setTitle: (title) => editNoteDraft(store, { title }, scheduleSave),
    setContent: (content) => editNoteDraft(store, { content }, scheduleSave),
    toggleTodo,
    flush,
    reload,
    keepMineAsCopy: (copyTitle) =>
      runKeepMineAsCopy({
        store,
        owner,
        copyTitle,
        createNote: webNotesClient.createNote,
        notifyChanged: notifyNotesChanged,
        reload,
      }),
  };
};
