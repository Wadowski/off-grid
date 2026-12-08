// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { createNote } from "../src/application/notes/create-note.js";
import type { NoteOwner, NotesActor } from "../src/types.js";

export const seedNote = async (
  db: ModuleDatabase,
  actor: NotesActor,
  owner: NoteOwner,
  title = "Gift ideas",
): Promise<string> => {
  const outcome = await createNote(db, actor, owner, {
    scope: owner.ownerFamilyId === null ? "personal" : "family",
    folderId: null,
    title,
    content: "Wooden spoon",
    color: null,
  });
  if (outcome.outcome !== "found") {
    throw new Error("seed note was not created");
  }
  return outcome.value.id;
};
