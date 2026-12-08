// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { sortMentionCandidates } from "../../domain/notes/sort-mention-candidates.js";
import type { MentionCandidate, NoteWriteOutcome, NotesActor } from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { loadVisibleNote } from "./load-visible-note.js";
import { readMentionAudience } from "./read-mention-audience.js";

export const listNoteMentionables = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
): Promise<NoteWriteOutcome<MentionCandidate[]>> =>
  readAsUser(db, actor, async (tx): Promise<NoteWriteOutcome<MentionCandidate[]>> => {
    const note = await loadVisibleNote(tx, noteId, actor.userId);
    if (note === null) {
      return { outcome: "not-found" };
    }
    if (note.access === "view") {
      return { outcome: "forbidden" };
    }
    const audience = await readMentionAudience(tx, note, actor.userId);
    return { outcome: "found", value: sortMentionCandidates(audience) };
  });
