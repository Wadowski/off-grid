// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { groupSharedNotesBySharer } from "../../domain/shares/group-shared-notes-by-sharer.js";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { findLiveNotesByIds } from "../../infrastructure/shares/find-live-notes-by-ids.js";
import { findShareRowsForPerson } from "../../infrastructure/shares/find-share-rows-for-person.js";
import type { NotesActor, SharedNotesGroup } from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { toSharedNoteEntries } from "./to-shared-note-entries.js";

export const listSharedWithMe = (
  db: ModuleDatabase,
  actor: NotesActor,
): Promise<SharedNotesGroup[]> =>
  readAsUser(db, actor, async (tx) => {
    const shares = await findShareRowsForPerson(tx, actor.userId);
    const notes = await findLiveNotesByIds(
      tx,
      shares.map((share) => share.noteId),
    );
    const sharers = await findDirectoryEntries(
      tx,
      shares.map((share) => share.sharedByUserId),
    );
    return groupSharedNotesBySharer(toSharedNoteEntries(shares, notes, sharers));
  });
