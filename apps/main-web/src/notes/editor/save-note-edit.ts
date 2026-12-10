// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isVersionConflict } from "./is-version-conflict.js";
import type { NoteSaveOutcome, NoteUpdateRequest } from "../types.js";
import type { webNotesClient } from "../../api/web-api-client.js";

export const saveNoteEdit = async (
  updateNote: typeof webNotesClient.updateNote,
  noteId: string,
  familyId: string | undefined,
  request: NoteUpdateRequest,
): Promise<NoteSaveOutcome> => {
  try {
    const note = await updateNote(noteId, request, familyId);
    return { kind: "saved", note };
  } catch (error) {
    return isVersionConflict(error) ? { kind: "conflict" } : { kind: "failed" };
  }
};
