// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteRecord } from "../../types.js";
import { toNoteEventPayload } from "./to-note-event-payload.js";

export const toNoteUpdatedPayload = (note: NoteRecord) => ({
  ...toNoteEventPayload(note),
  pinned: note.pinned,
  archived: note.archived,
  deletedAt: note.deletedAt === null ? null : note.deletedAt.toISOString(),
});
