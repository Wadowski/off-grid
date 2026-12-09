// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findNoteAccesses } from "../../linkable-entities/find-note-accesses.js";
import type { ActingContext, EndAccess, ResolvedLinkEnd } from "../../../types.js";

export const resolveNoteEnds = async (
  tx: ModuleTransaction,
  acting: ActingContext,
  entityIds: readonly string[],
): Promise<ResolvedLinkEnd[]> => {
  const accesses = await findNoteAccesses(tx, entityIds, acting);
  return accesses.map((note) => ({
    entityType: "note",
    entityId: note.noteId,
    title: note.title,
    access: noteAccessToEndAccess(note.access),
    listable: true,
    details: {},
  }));
};

const noteAccessToEndAccess = (access: "owner" | "edit" | "view"): EndAccess =>
  access === "view" ? "read" : "write";
