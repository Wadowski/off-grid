// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { canShareNote } from "../../domain/shares/can-share-note.js";
import type { NoteRecord, NotesActor } from "../../types.js";
import { isFamilyMemberFor } from "../notes/is-family-member-for.js";

export const mayShareNote = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  actor: NotesActor,
): Promise<boolean> => canShareNote(note, actor.userId, await isFamilyMemberFor(tx, note, actor));
