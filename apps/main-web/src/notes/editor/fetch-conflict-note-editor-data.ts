// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData } from "../types.js";
import { fetchNoteEditorData } from "./fetch-note-editor-data.js";

export const fetchConflictNoteEditorData = async (
  noteId: string,
  familyId: string | undefined,
): Promise<NoteEditorData> => ({
  ...(await fetchNoteEditorData(noteId, familyId)),
  conflict: true,
});
