// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AfterCreateStep } from "../../calendar-events/new-event-modal/types.js";
import { toNoteFamilyId } from "../links/to-note-family-id.js";
import type { NoteOwner } from "../types.js";
import { linkEventToNote } from "./link-event-to-note.js";

export const toSetTimeStep = (noteId: string, owner: NoteOwner): AfterCreateStep => ({
  run: (eventId) => linkEventToNote(noteId, eventId, toNoteFamilyId(owner)),
  failedTextId: "notes.setTime.linkFailed",
  retryTextId: "notes.setTime.retryLink",
});
