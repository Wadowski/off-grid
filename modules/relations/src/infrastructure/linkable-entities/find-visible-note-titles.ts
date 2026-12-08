// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { noteIdsOfEndpoints } from "../../domain/note-ids-of-endpoints.js";
import type { ActingContext, LinkableEnd, LinkEndpoint } from "../../types.js";
import { findNoteAccesses } from "../linkable-notes/find-note-accesses.js";

export const findVisibleNoteTitles = async (
  tx: ModuleTransaction,
  acting: ActingContext,
  endpoints: readonly LinkEndpoint[],
): Promise<LinkableEnd[]> => {
  const accesses = await findNoteAccesses(tx, noteIdsOfEndpoints(endpoints), acting);
  return accesses.map((note) => ({
    entityType: "note",
    entityId: note.noteId,
    title: note.title,
  }));
};
