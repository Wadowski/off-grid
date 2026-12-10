// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../../api/web-api-client.js";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import type { NoteEditorData } from "../types.js";
import { isNoteNotFound } from "./is-note-not-found.js";
import { toLoadedEditorData } from "./to-loaded-editor-data.js";

export const fetchNoteEditorData = async (
  noteId: string,
  familyId: string | undefined,
): Promise<NoteEditorData> => {
  try {
    const note = await webNotesClient.getNote(noteId, familyId);
    return toLoadedEditorData(note);
  } catch (error) {
    return {
      ...EMPTY_NOTE_EDITOR_DATA,
      loadStatus: isNoteNotFound(error) ? "notFound" : "failed",
    };
  }
};
