// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import { webNotesClient } from "../../api/web-api-client.js";
import { NOTE_AUTOSAVE_DEBOUNCE_MS, EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { notifyNotesChanged } from "../notify-notes-changed.js";
import { toOwnerScope } from "../to-owner-scope.js";
import type {
  NoteDraft,
  NoteEditorData,
  NoteEditorState,
  NoteOwner,
  NoteSavedSnapshot,
} from "../types.js";
import { fetchNoteEditorData } from "./fetch-note-editor-data.js";
import { keepNoteAsCopy } from "./keep-note-as-copy.js";
import { saveNoteEdit } from "./save-note-edit.js";
import { toSaveRequest } from "./to-save-request.js";
import { toSaveStatus } from "./to-save-status.js";

const toSavedSnapshot = (
  previous: NoteSavedSnapshot,
  request: { readonly title?: string; readonly content?: string },
  version: number,
): NoteSavedSnapshot => ({
  title: request.title ?? previous.title,
  content: request.content ?? previous.content,
  version,
});

export const useNoteEditor = (noteId: string, owner: NoteOwner): NoteEditorState => {
  const familyId = toOwnerScope(owner).familyId;
  const [data, setData] = useState<NoteEditorData>(EMPTY_NOTE_EDITOR_DATA);
  const dataRef = useRef<NoteEditorData>(EMPTY_NOTE_EDITOR_DATA);
  const timerRef = useRef<number | null>(null);

  const commit = (next: NoteEditorData): void => {
    dataRef.current = next;
    setData(next);
  };

  const patch = (changes: Partial<NoteEditorData>): void => {
    commit({ ...dataRef.current, ...changes });
  };

  const clearTimer = (): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const save = async (): Promise<void> => {
    const current = dataRef.current;
    const readOnly = current.note?.access === "view";
    if (current.saved === null || current.note === null || readOnly) {
      return;
    }
    if (current.inFlight || current.conflict) {
      return;
    }
    const request = toSaveRequest(current.draft, current.saved);
    if (request === null) {
      return;
    }
    patch({ inFlight: true, failed: false });
    const outcome = await saveNoteEdit(webNotesClient.updateNote, noteId, familyId, request);
    if (outcome.kind === "conflict") {
      patch({ inFlight: false, conflict: true });
      return;
    }
    if (outcome.kind === "failed") {
      patch({ inFlight: false, failed: true });
      return;
    }
    notifyNotesChanged();
    const saved = toSavedSnapshot(current.saved, request, outcome.note.version);
    patch({ inFlight: false, note: outcome.note, saved });
    if (toSaveRequest(dataRef.current.draft, saved) !== null) {
      await save();
    }
  };

  const scheduleSave = (): void => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      void save();
    }, NOTE_AUTOSAVE_DEBOUNCE_MS);
  };

  const flush = (): void => {
    clearTimer();
    void save();
  };

  const reload = (): void => {
    clearTimer();
    patch({ loadStatus: "loading" });
    void fetchNoteEditorData(noteId, familyId).then(commit);
  };

  const editDraft = (changes: Partial<NoteDraft>): void => {
    const current = dataRef.current;
    if (current.note?.access === "view") {
      return;
    }
    patch({ draft: { ...current.draft, ...changes } });
    scheduleSave();
  };

  const keepMineAsCopy = async (copyTitle: string): Promise<string | null> => {
    const current = dataRef.current;
    if (current.note === null) {
      return null;
    }
    const copyId = await keepNoteAsCopy(
      webNotesClient.createNote,
      owner,
      current.note.folderId,
      current.draft,
      copyTitle,
    );
    notifyNotesChanged();
    reload();
    return copyId;
  };

  useEffect(() => {
    void fetchNoteEditorData(noteId, familyId).then(commit);
    return () => {
      clearTimer();
      void save();
    };
  }, [noteId, familyId]);

  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [noteId, familyId]);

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
    setTitle: (title) => editDraft({ title }),
    setContent: (content) => editDraft({ content }),
    flush,
    reload,
    keepMineAsCopy,
  };
};
