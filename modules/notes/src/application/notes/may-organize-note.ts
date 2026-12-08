// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { canOrganizeNote } from "../../domain/notes/can-organize-note.js";
import type { NoteRecord, NotesActor } from "../../types.js";
import { isFamilyMemberFor } from "./is-family-member-for.js";

export const mayOrganizeNote = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  actor: NotesActor,
): Promise<boolean> =>
  canOrganizeNote(note, actor.userId, await isFamilyMemberFor(tx, note, actor));
