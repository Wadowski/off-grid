// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { isShareInsertRefused } from "../../infrastructure/shares/is-share-insert-refused.js";
import type { NotesActor, ShareNoteInput, ShareNoteOutcome } from "../../types.js";
import { loadVisibleNote } from "../notes/load-visible-note.js";
import { writeAsUser } from "../write-as-user.js";
import { findShareTarget } from "./find-share-target.js";
import { mayShareNote } from "./may-share-note.js";
import { writeNoteShare } from "./write-note-share.js";

export const shareNote = async (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  input: ShareNoteInput,
): Promise<ShareNoteOutcome> => {
  try {
    return await writeAsUser(db, actor, async (tx): Promise<ShareNoteOutcome> => {
      const note = await loadVisibleNote(tx, noteId, actor.userId);
      if (note === null) {
        return { outcome: "not-found" };
      }
      if (!(await mayShareNote(tx, note, actor))) {
        return { outcome: "forbidden" };
      }
      const target = await findShareTarget(tx, note, actor, input.sharedWithUserId);
      if (target === null) {
        return { outcome: "target-refused" };
      }
      return writeNoteShare(tx, actor, note, target, input.accessType);
    });
  } catch (error) {
    if (isShareInsertRefused(error)) {
      return { outcome: "target-refused" };
    }
    throw error;
  }
};
