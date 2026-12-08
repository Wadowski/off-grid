// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { sortTagCounts } from "../../domain/notes/sort-tag-counts.js";
import { countTagsForNotes } from "../../infrastructure/notes/count-tags-for-notes.js";
import { findNoteIdsForTagCounts } from "../../infrastructure/notes/find-note-ids-for-tag-counts.js";
import type { NoteTagListOutcome, NoteTagListQuery, NotesActor } from "../../types.js";
import { requestedOwners } from "../folders/requested-owners.js";
import { isVisibleNoteFolder } from "../folders/is-visible-note-folder.js";
import { readAsUser } from "../read-as-user.js";

export const listNoteTags = (
  db: ModuleDatabase,
  actor: NotesActor,
  query: NoteTagListQuery,
): Promise<NoteTagListOutcome> =>
  readAsUser(db, actor, async (tx): Promise<NoteTagListOutcome> => {
    if (query.scope === "family" && actor.familyId === null) {
      return { outcome: "no-family" };
    }
    if (query.folderId !== undefined && !(await isVisibleNoteFolder(tx, query.folderId))) {
      return { outcome: "folder-not-found" };
    }
    const noteIds = await findNoteIdsForTagCounts(
      tx,
      requestedOwners(query.scope, actor),
      query.folderId,
    );
    return { outcome: "found", value: sortTagCounts(await countTagsForNotes(tx, noteIds)) };
  });
